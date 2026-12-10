import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const aboutPageSource = readFileSync("src/app/about/page.tsx", "utf8");

describe("SEO about page", () => {
  it("keeps a factual answer-engine product definition", () => {
    expect(aboutPageSource).toContain("What does Trim Proof do?");
    expect(aboutPageSource).toContain("PDF/X-1a:2001 proofs across 9 commercial formats");
    expect(aboutPageSource).toContain("0.125 in bleed, exterior crop marks");
    expect(aboutPageSource).toContain("CMYK ICC profiles");
    expect(aboutPageSource).toContain("1-Click Fix My Existing PDF");
  });

  it("keeps all 9 supported products, pricing, and proof paths visible", () => {
    expect(aboutPageSource).toContain(
      "Business cards, flyers, posters, 6-panel tri-fold brochures, postcards, letterhead, 4 x 9 rack cards, 4.25 x 11 door hangers, and 9 x 6.5 USPS EDDM flats"
    );
    expect(aboutPageSource).toContain("$12 one-export credit");
    expect(aboutPageSource).toContain("$49/month Trim Proof Pro");
    expect(aboutPageSource).toContain("14-day free copy/typo re-exports");
  });

  it("keeps V2/V3 product boundaries explicit", () => {
    expect(aboutPageSource).toContain("not a physical print shop");
    expect(aboutPageSource).toContain("does not accept raw .docx, .pptx, .fig, or .indd files");
    expect(aboutPageSource).toContain("lightweight read-only preview and approval sign-off");
    expect(aboutPageSource).toContain("does not guarantee acceptance by every commercial printer or postal facility");
  });

  it("includes GEO-relevant structured data types", () => {
    expect(aboutPageSource).toContain('"@type": "AboutPage"');
    expect(aboutPageSource).toContain('"@type": "Organization"');
    expect(aboutPageSource).toContain('"@type": "SoftwareApplication"');
    expect(aboutPageSource).toContain('"@type": "FAQPage"');
    expect(aboutPageSource).toContain('"@type": "BreadcrumbList"');
  });
});
