import type { Metadata } from "next";
import { MarketingSite } from "@/components/marketing-site";
import { buildIndexableAlternates } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  alternates: buildIndexableAlternates("/")
};

export default function Home() {
  return <MarketingSite />;
}
