import type Stripe from "stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { sendServerAnalyticsEvent } from "@/lib/analytics/server-events";
import {
  exportOrderStatusForSubscription,
  recordPaidExportOrder,
  stripeObjectId,
  updateExportOrderBySessionId,
  updateExportOrdersByPaymentIntentId,
  updateExportOrdersBySubscriptionId
} from "@/lib/billing/order-lifecycle";
import { getStripeClient } from "@/lib/billing/stripe";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

function centsToValue(amount?: number | null) {
  return typeof amount === "number" ? Number((amount / 100).toFixed(2)) : undefined;
}

function numericSessionId(value?: string) {
  const sessionId = Number(value);
  return Number.isFinite(sessionId) && sessionId > 0 ? sessionId : undefined;
}

function invoiceSubscriptionId(invoice: { subscription?: string | { id?: string | null } | null; parent?: { subscription_details?: { subscription?: string | { id?: string | null } | null } | null } | null }) {
  return stripeObjectId(invoice.parent?.subscription_details?.subscription ?? invoice.subscription);
}

type SupabaseClient = NonNullable<ReturnType<typeof createServiceSupabaseClient>>;

// credits_usage has a unique index on stripe_session_id, so a redelivered event hits this on the second insert.
function isDuplicateInsert(error: { code?: string; message?: string }) {
  return error.code === "23505" || /duplicate key|already exists/i.test(error.message ?? "");
}

// Postgres errors a redelivery can never fix: 23503 FK violation (the user was deleted), 22P02 malformed uuid in
// client_reference_id, and 23505 on users. A 23505 on credits_usage is the redelivery case and is handled as done.
function isTerminalWriteError(label: string, error: { code?: string }) {
  return error.code === "23503" || error.code === "22P02" || (error.code === "23505" && label.startsWith("users."));
}

type WriteScope = { eventId: string; eventType: string; sessionId: string; userId: string };

/**
 * Runs a write the paid order depends on. "failed" (after a redacted log) means transient, so the caller answers 500
 * and Stripe retries. "terminal" means a retry cannot succeed: it is alerted once and the caller answers 200.
 */
async function runOrderWrite(
  label: string,
  scope: WriteScope,
  write: () => PromiseLike<{ error: { code?: string; message?: string } | null }>,
  options: { ignoreDuplicate?: boolean } = {}
): Promise<"ok" | "failed" | "terminal"> {
  try {
    const { error } = await write();
    if (!error || (options.ignoreDuplicate && isDuplicateInsert(error))) {
      return "ok";
    }
    if (isTerminalWriteError(label, error)) {
      console.error("stripe_webhook_terminal", { write: label, ...scope, code: error.code });
      return "terminal";
    }
    console.error("Trim Proof Stripe webhook order write failed", { write: label, eventType: scope.eventType, error: describeServerError(error.message) });
  } catch (error) {
    console.error("Trim Proof Stripe webhook order write failed", { write: label, eventType: scope.eventType, error: describeServerError(error) });
  }
  return "failed";
}

function userSubscriptionStatusForStripe(status?: Stripe.Subscription.Status | string | null): "active" | "past_due" | "canceled" {
  if (status === "active" || status === "trialing") {
    return "active";
  }
  if (status === "past_due" || status === "unpaid") {
    return "past_due";
  }
  return "canceled";
}

async function syncUserSubscriptionStatusByCustomer(
  supabase: SupabaseClient,
  customerId: string | undefined,
  status: "active" | "past_due" | "canceled"
) {
  if (!customerId) {
    return;
  }
  const { error } = await supabase
    .from("users")
    .update({ subscription_status: status })
    .eq("stripe_customer_id", customerId);
  if (error) {
    throw new Error(error.message);
  }
}

const FOREIGN_STRIPE_METADATA_KEYS = [
  "app",
  "tenant",
  "invarent_account_id",
  "invarent_plan_code",
  "dramwell_plan_key",
  "dramwell_signup_kind",
  "product_key"
] as const;

function isForeignSharedStripeMetadata(metadata?: Stripe.Metadata | null) {
  if (!metadata) {
    return false;
  }
  if (metadata.product && metadata.product !== "trimproof") {
    return true;
  }
  if (!metadata.product && FOREIGN_STRIPE_METADATA_KEYS.some((key) => Boolean(metadata[key]))) {
    return true;
  }
  return false;
}

async function isTrimProofPaymentIntentForRefundTombstone(
  stripe: NonNullable<ReturnType<typeof getStripeClient>>,
  supabase: SupabaseClient,
  paymentIntentId: string,
  chargeMetadata?: Stripe.Metadata | null
): Promise<boolean> {
  if (isForeignSharedStripeMetadata(chargeMetadata)) {
    return false;
  }
  if (chargeMetadata?.product === "trimproof") {
    return true;
  }

  // If the order row already exists in Trim Proof's export_orders, transition it directly without calling Stripe.
  const { data: existing, error: existingError } = await supabase
    .from("export_orders")
    .select("id")
    .eq("stripe_payment_intent_id", paymentIntentId)
    .limit(1);
  if (existingError) {
    throw new Error(existingError.message);
  }
  if (existing && existing.length > 0) {
    return true;
  }

  // Before writing an early-refund tombstone on a shared Stripe account, confirm the PaymentIntent belongs to a Trim Proof Checkout Session.
  const listSessions = stripe.checkout?.sessions?.list;
  if (typeof listSessions !== "function") {
    return true;
  }
  const sessions = await listSessions.call(stripe.checkout.sessions, {
    payment_intent: paymentIntentId,
    limit: 1
  });
  const matched = sessions?.data?.[0];
  if (!matched) {
    return false;
  }
  return matched.metadata?.product === "trimproof";
}

async function handleLifecycleEvent(
  supabase: SupabaseClient,
  stripe: NonNullable<ReturnType<typeof getStripeClient>>,
  event: Stripe.Event
) {
  if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    if (isForeignSharedStripeMetadata(session.metadata)) {
      return;
    }
    await updateExportOrderBySessionId(supabase, session.id, "expired");
  } else if (event.type === "charge.refunded") {
    const charge = event.data.object;
    const paymentIntentId = stripeObjectId(charge.payment_intent);
    if (charge.refunded && paymentIntentId) {
      const belongsToTrimProof = await isTrimProofPaymentIntentForRefundTombstone(
        stripe,
        supabase,
        paymentIntentId,
        charge.metadata
      );
      if (!belongsToTrimProof) {
        return;
      }
      await updateExportOrdersByPaymentIntentId(supabase, paymentIntentId, "refunded");
    }
  } else if (event.type === "invoice.paid") {
    const invoice = event.data.object;
    const subscriptionId = invoiceSubscriptionId(invoice);
    if (subscriptionId) {
      await updateExportOrdersBySubscriptionId(supabase, subscriptionId, "paid", { reactivate: true });
      await syncUserSubscriptionStatusByCustomer(supabase, stripeObjectId(invoice.customer), "active");
    }
  } else if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object;
    const subscriptionId = invoiceSubscriptionId(invoice);
    if (subscriptionId) {
      await updateExportOrdersBySubscriptionId(supabase, subscriptionId, "expired");
      await syncUserSubscriptionStatusByCustomer(supabase, stripeObjectId(invoice.customer), "past_due");
    }
  } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const subscription = event.data.object;
    if (isForeignSharedStripeMetadata(subscription.metadata)) {
      return;
    }
    await updateExportOrdersBySubscriptionId(supabase, subscription.id, exportOrderStatusForSubscription(subscription.status));
    const targetUserStatus = event.type === "customer.subscription.deleted" ? "canceled" : userSubscriptionStatusForStripe(subscription.status);
    await syncUserSubscriptionStatusByCustomer(supabase, stripeObjectId(subscription.customer), targetUserStatus);
  }
}

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = (await headers()).get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const body = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("Trim Proof Stripe webhook signature verification failed", {
      error: describeServerError(error)
    });
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    // The signature already verified, so the event is genuine; answering 2xx would make Stripe drop a paid event.
    console.error("Trim Proof Stripe webhook cannot persist: Supabase service client is not configured", {
      eventType: event.type
    });
    return NextResponse.json({ error: "Order storage is not configured." }, { status: 503 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (isForeignSharedStripeMetadata(session.metadata)) {
      return NextResponse.json({ received: true, ignored: true });
    }
    const entitlement = session.metadata?.entitlement;
    const userId = session.client_reference_id;
    let order: Awaited<ReturnType<typeof recordPaidExportOrder>> | undefined;
    if (entitlement === "export_credit" || entitlement === "subscription") {
      try {
        order = await recordPaidExportOrder(supabase, {
          stripe_session_id: session.id,
          stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
          stripe_payment_intent_id: stripeObjectId(session.payment_intent),
          stripe_subscription_id: stripeObjectId(session.subscription),
          amount_total_cents: session.amount_total ?? null,
          currency: session.currency?.toUpperCase() ?? null,
          customer_email: session.customer_details?.email ?? session.customer_email ?? null,
          entitlement,
          checkout_mode: session.mode
        });
      } catch (error) {
        // 500 keeps Stripe retrying the delivery; the log is the only place the cause is visible.
        console.error("Trim Proof Stripe webhook order record failed", {
          eventType: event.type,
          error: describeServerError(error)
        });
        return NextResponse.json({ error: "Checkout order could not be recorded." }, { status: 500 });
      }
      // Duplicate deliveries and orders that landed refunded must not send another purchase event.
      if (order?.created && !order.refunded) {
        const analytics = await sendServerAnalyticsEvent({
          name: "purchase",
          clientId: session.metadata?.ga_client_id,
          userId,
          params: {
            transaction_id: session.id,
            affiliation: "trimproof.com",
            value: centsToValue(session.amount_total),
            currency: session.currency?.toUpperCase() ?? "USD",
            entitlement,
            checkout_mode: session.mode,
            session_id: numericSessionId(session.metadata?.ga_session_id),
            page_path: session.metadata?.page_path,
            traffic_origin: session.metadata?.traffic_origin,
            items: [
              {
                item_id: entitlement === "subscription" ? "trimproof_pro_monthly" : "trimproof_export_credit",
                item_name: entitlement === "subscription" ? "Trim Proof Pro" : "Trim Proof Export Credit",
                price: centsToValue(session.amount_total) ?? 0,
                quantity: 1
              }
            ]
          }
        });
        if (analytics.status === "failed") {
          console.error("Trim Proof server analytics event failed", {
            event: "purchase",
            provider: analytics.provider,
            reason: describeServerError(analytics.reason)
          });
        }
      }
    }
    // A transient write failure returns 500 so Stripe redelivers. Redelivery is safe: the order upsert ignores duplicates,
    // the credit insert is unique on stripe_session_id (a duplicate counts as done) and the user update is a plain set.
    // A terminal failure (see isTerminalWriteError) returns 200: retrying it for three days cannot succeed.
    const scope = { eventId: event.id, eventType: event.type, sessionId: session.id, userId: userId ?? "" };
    if (userId && entitlement === "export_credit" && !order?.refunded) {
      const credited = await runOrderWrite(
        "credits_usage.insert",
        scope,
        () =>
          supabase.from("credits_usage").insert({
            user_id: userId,
            delta: 1,
            reason: "purchase",
            stripe_session_id: session.id
          }),
        { ignoreDuplicate: true }
      );
      if (credited === "failed") {
        return NextResponse.json({ error: "Checkout credit could not be recorded." }, { status: 500 });
      }
      if (credited === "terminal") {
        return NextResponse.json({ received: true, persisted: false });
      }
    }
    if (userId && entitlement === "subscription") {
      const activated = await runOrderWrite("users.update", scope, () =>
        supabase
          .from("users")
          .update({
            subscription_status: "active",
            stripe_customer_id: typeof session.customer === "string" ? session.customer : undefined
          })
          .eq("id", userId)
      );
      if (activated === "failed") {
        return NextResponse.json({ error: "Subscription could not be activated." }, { status: 500 });
      }
      if (activated === "terminal") {
        return NextResponse.json({ received: true, persisted: false });
      }
    }
  } else {
    try {
      await handleLifecycleEvent(supabase, stripe, event);
    } catch (error) {
      // A 0-row lifecycle update is a logged no-op; only database failures reach here, and Stripe should retry them.
      console.error("Trim Proof Stripe webhook lifecycle update failed", {
        eventType: event.type,
        error: describeServerError(error)
      });
      return NextResponse.json({ error: "Order lifecycle update failed." }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true, persisted: true });
}
