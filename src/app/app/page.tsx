import Link from "next/link";
import type { Metadata } from "next";
import { PressForgeWorkspace } from "@/components/press-forge-workspace";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";

export const metadata: Metadata = {
  title: "Design Workspace",
  description: "Create a print design, review its preflight checks, and export a clean PDF/X proof with Trim Proof.",
  alternates: {
    canonical: "/app"
  },
  robots: {
    index: false,
    follow: false
  }
};

const defaultBriefByProduct: Record<ProductType, string> = {
  business_card: "Create a premium business card for a modern design studio. Clean layout with bold vector typography.",
  flyer: "Create an 8.5 x 11 promotional event flyer for a neighborhood coffee roastery grand opening.",
  poster: "Create an 11 x 17 campaign poster for an independent jazz festival with clear date, venue, and ticket info.",
  brochure: "Create an 8.5 x 11 tri-fold service brochure with clear panel hierarchy, brand overview, and contact details.",
  postcard: "Create a 6 x 4 direct-mail postcard offer with bold headline, seasonal promotion, and clean safe margins.",
  letterhead: "Create an 8.5 x 11 corporate letterhead with refined header contact details and generous writing margins."
};

function parseRequestedProduct(value?: string): ProductType | undefined {
  if (!value) {
    return undefined;
  }
  const normalized = value.trim().toLowerCase().replaceAll("-", "_");
  return normalized in PRODUCT_PROFILES ? (normalized as ProductType) : undefined;
}

interface AppPageProps {
  searchParams: Promise<{
    checkout?: string;
    mode?: string;
    product?: string;
    session_id?: string;
  }>;
}

export default async function AppPage({ searchParams }: AppPageProps) {
  const params = await searchParams;
  const requestedProduct = parseRequestedProduct(params.product);
  const nextQuery = new URLSearchParams();
  if (params.checkout) {
    nextQuery.set("checkout", params.checkout);
  }
  if (params.mode) {
    nextQuery.set("mode", params.mode);
  }
  if (requestedProduct) {
    nextQuery.set("product", requestedProduct);
  }
  if (params.session_id) {
    nextQuery.set("session_id", params.session_id);
  }
  const nextPath = `/app${nextQuery.toString() ? `?${nextQuery.toString()}` : ""}`;
  const account = await getAccountSessionFromCookies();

  if (!account) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <section className="w-full max-w-lg rounded-[8px] border border-border bg-surface p-6 shadow-[0_18px_60px_oklch(0.18_0.02_252_/_0.12)]">
          <p className="text-xs font-bold uppercase text-brand">Trim Proof</p>
          <h1 className="mt-3 font-display text-3xl font-bold text-surface-ink">Your print workspace starts with a free account.</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Try a watermarked sample and review its file checks. When you need a clean PDF/X download,
            choose one export for $12 or Pro for $49 per month with 15 exports.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex h-11 items-center justify-center rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white"
              href={`/signup?next=${encodeURIComponent(nextPath)}`}
            >
              Create free account
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-[8px] border border-border bg-background px-4 text-sm font-bold text-surface-ink"
              href={`/login?next=${encodeURIComponent(nextPath)}`}
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const initialBrief = requestedProduct ? defaultBriefByProduct[requestedProduct] : undefined;
  const initialSpec = requestedProduct
    ? deriveLayoutSpecFromBrief({ brief: initialBrief, productType: requestedProduct })
    : sampleBusinessCardLayout;

  return (
    <PressForgeWorkspace
      accountEmail={account.email}
      checkoutSessionId={params.checkout === "success" ? params.session_id : undefined}
      checkoutState={params.checkout}
      initialBrief={initialBrief}
      initialMode={params.mode === "advanced" ? "advanced" : "dummy"}
      initialSpec={initialSpec}
    />
  );
}
