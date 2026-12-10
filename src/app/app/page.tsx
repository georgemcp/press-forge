import type { Metadata } from "next";
import { PressForgeWorkspace } from "@/components/press-forge-workspace";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
import type { LeftPanelTab } from "@/lib/print/workspace-state";

export const metadata: Metadata = {
  title: "Design Workspace",
  description: "Create a print design, edit 2-sided layouts, repair existing Canva/Figma PDFs, review preflight checks, and export a verified ISO PDF/X-1a:2001 proof with Trim Proof.",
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
  brochure: "Create an 11 x 8.5 tri-fold service brochure with clear panel hierarchy, brand overview, and contact details.",
  postcard: "Create a 6 x 4 direct-mail postcard offer with bold headline, seasonal promotion, and clean safe margins.",
  letterhead: "Create an 8.5 x 11 corporate letterhead with refined header contact details and generous writing margins.",
  rack_card: "Create a 4 x 9 visitor rack card for a waterfront kayak tour company with clear departure hours and QR booking.",
  door_hanger: "Create a 4.25 x 11 residential solar door hanger with neighborhood offer and contact details.",
  eddm_flat: "Create a 9 x 6.5 EDDM retail direct-mail flat for a seasonal furniture sale with offer code and address block."
};

function parseRequestedProduct(value?: string): ProductType | undefined {
  if (!value) {
    return undefined;
  }
  const normalized = value.trim().toLowerCase().replaceAll("-", "_");
  return normalized in PRODUCT_PROFILES ? (normalized as ProductType) : undefined;
}

function parseInitialTab(value?: string): LeftPanelTab {
  const normalized = value?.trim().toLowerCase().replaceAll("-", "_");
  if (normalized === "fix_pdf" || normalized === "canvas" || normalized === "uploads" || normalized === "specs") {
    return normalized;
  }
  return "brief";
}

interface AppPageProps {
  searchParams: Promise<{
    checkout?: string;
    mode?: string;
    product?: string;
    session_id?: string;
    tab?: string;
  }>;
}

export default async function AppPage({ searchParams }: AppPageProps) {
  const params = await searchParams;
  const requestedProduct = parseRequestedProduct(params.product);
  const initialTab = parseInitialTab(params.tab);
  const account = await getAccountSessionFromCookies();

  const initialBrief = requestedProduct ? defaultBriefByProduct[requestedProduct] : undefined;
  const initialSpec = requestedProduct
    ? deriveLayoutSpecFromBrief({
        brief: initialBrief,
        productType: requestedProduct,
        sides: requestedProduct === "brochure" || requestedProduct === "postcard" || requestedProduct === "eddm_flat" ? 2 : 1
      })
    : sampleBusinessCardLayout;

  return (
    <PressForgeWorkspace
      accountEmail={account?.email ?? null}
      checkoutSessionId={params.checkout === "success" ? params.session_id : undefined}
      checkoutState={params.checkout}
      initialBrief={initialBrief}
      initialMode={account && params.mode === "advanced" ? "advanced" : "dummy"}
      initialSpec={initialSpec}
      initialTab={initialTab}
    />
  );
}
