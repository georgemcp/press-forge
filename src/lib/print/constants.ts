export const POINTS_PER_INCH = 72;

export const PRODUCT_PROFILES = {
  business_card: {
    id: "business_card",
    label: "Business card",
    trimWidthIn: 3.5,
    trimHeightIn: 2,
    bleedIn: 0.125,
    safeMarginIn: 0.125,
    slugIn: 0.25
  },
  postcard: {
    id: "postcard",
    label: "Postcard",
    trimWidthIn: 6,
    trimHeightIn: 4,
    bleedIn: 0.125,
    safeMarginIn: 0.125,
    slugIn: 0.25
  },
  flyer: {
    id: "flyer",
    label: "Flyer",
    trimWidthIn: 8.5,
    trimHeightIn: 11,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  },
  poster: {
    id: "poster",
    label: "Poster",
    trimWidthIn: 11,
    trimHeightIn: 17,
    bleedIn: 0.125,
    safeMarginIn: 0.5,
    slugIn: 0.25
  },
  brochure: {
    id: "brochure",
    label: "Tri-fold brochure",
    trimWidthIn: 11,
    trimHeightIn: 8.5,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  },
  letterhead: {
    id: "letterhead",
    label: "Letterhead",
    trimWidthIn: 8.5,
    trimHeightIn: 11,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  },
  rack_card: {
    id: "rack_card",
    label: "Rack card",
    trimWidthIn: 4,
    trimHeightIn: 9,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  },
  door_hanger: {
    id: "door_hanger",
    label: "Door hanger",
    trimWidthIn: 4.25,
    trimHeightIn: 11,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  },
  eddm_flat: {
    id: "eddm_flat",
    label: "EDDM flat",
    trimWidthIn: 9,
    trimHeightIn: 6.5,
    bleedIn: 0.125,
    safeMarginIn: 0.25,
    slugIn: 0.25
  }
} as const;

export const PRODUCT_TYPES = [
  "business_card",
  "postcard",
  "flyer",
  "poster",
  "brochure",
  "letterhead",
  "rack_card",
  "door_hanger",
  "eddm_flat"
] as const;

export type ProductType = keyof typeof PRODUCT_PROFILES;

export const PRINT_PROFILES = {
  USWebCoatedSWOP: {
    id: "USWebCoatedSWOP",
    label: "US Web Coated SWOP v2",
    market: "US general commercial print",
    iccFileName: "USWebCoatedSWOP.icc"
  },
  GRACoL2013: {
    id: "GRACoL2013",
    label: "GRACoL2013",
    market: "US sheetfed/coated workflows",
    iccFileName: "GRACoL2013.icc"
  },
  FOGRA39: {
    id: "FOGRA39",
    label: "FOGRA39",
    market: "European coated workflows",
    iccFileName: "FOGRA39.icc"
  }
} as const;

export type PrintProfileId = keyof typeof PRINT_PROFILES;

export const PRINT_FONT_FAMILIES = {
  instrument_sans: {
    id: "instrument_sans",
    label: "Instrument Sans",
    category: "sans",
    filePrefix: "InstrumentSans",
    cssStack: "var(--font-body), 'Instrument Sans', sans-serif",
    svgFamily: "Instrument Sans"
  },
  bricolage: {
    id: "bricolage",
    label: "Bricolage Grotesque",
    category: "display",
    filePrefix: "BricolageGrotesque",
    cssStack: "var(--font-display), 'Bricolage Grotesque', sans-serif",
    svgFamily: "Bricolage Grotesque"
  },
  plus_jakarta: {
    id: "plus_jakarta",
    label: "Plus Jakarta Sans",
    category: "sans",
    filePrefix: "PlusJakartaSans",
    cssStack: "'Plus Jakarta Sans', var(--font-body), sans-serif",
    svgFamily: "Plus Jakarta Sans"
  },
  playfair: {
    id: "playfair",
    label: "Playfair Display",
    category: "serif",
    filePrefix: "PlayfairDisplay",
    cssStack: "'Playfair Display', Georgia, serif",
    svgFamily: "Playfair Display"
  },
  lora: {
    id: "lora",
    label: "Lora",
    category: "serif",
    filePrefix: "Lora",
    cssStack: "'Lora', Georgia, serif",
    svgFamily: "Lora"
  },
  jetbrains_mono: {
    id: "jetbrains_mono",
    label: "JetBrains Mono",
    category: "mono",
    filePrefix: "JetBrainsMono",
    cssStack: "'JetBrains Mono', ui-monospace, monospace",
    svgFamily: "JetBrains Mono"
  }
} as const;

export const PRINT_FONT_FAMILY_IDS = [
  "instrument_sans",
  "bricolage",
  "plus_jakarta",
  "playfair",
  "lora",
  "jetbrains_mono"
] as const;

export type PrintFontFamilyId = keyof typeof PRINT_FONT_FAMILIES;

/**
 * Standard 11 x 8.5 in asymmetric roll-fold tri-fold brochure panel layout:
 * - Outside spread (left -> right): 3.6875 in (Front/Left) | 3.6875 in (Back/Center) | 3.625 in (Tuck-in Flap)
 *   Fold creases at x = 3.6875 in and x = 7.375 in.
 * - Inside spread (left -> right): 3.625 in (Inside Flap) | 3.6875 in (Inside Center) | 3.6875 in (Inside Right)
 *   Fold creases at x = 3.625 in and x = 7.3125 in (exact horizontal mirror of outside creases).
 */
export const TRIFOLD_BROCHURE_PANELS = {
  outside: {
    creasesIn: [3.6875, 7.375] as const,
    panels: [
      { id: "outside_left", label: "Left Panel (3.6875 in)", xStartIn: 0, widthIn: 3.6875 },
      { id: "outside_center", label: "Back Center (3.6875 in)", xStartIn: 3.6875, widthIn: 3.6875 },
      { id: "outside_flap", label: "Tuck Flap (3.625 in)", xStartIn: 7.375, widthIn: 3.625 }
    ] as const
  },
  inside: {
    creasesIn: [3.625, 7.3125] as const,
    panels: [
      { id: "inside_flap", label: "Inside Flap (3.625 in)", xStartIn: 0, widthIn: 3.625 },
      { id: "inside_center", label: "Inside Center (3.6875 in)", xStartIn: 3.625, widthIn: 3.6875 },
      { id: "inside_right", label: "Inside Right (3.6875 in)", xStartIn: 7.3125, widthIn: 3.6875 }
    ] as const
  }
} as const;

export function inchesToPoints(inches: number) {
  return inches * POINTS_PER_INCH;
}

export function getPageGeometry(productType: ProductType) {
  const profile = PRODUCT_PROFILES[productType];
  const trimWidth = inchesToPoints(profile.trimWidthIn);
  const trimHeight = inchesToPoints(profile.trimHeightIn);
  const bleed = inchesToPoints(profile.bleedIn);
  const safe = inchesToPoints(profile.safeMarginIn);
  const slug = inchesToPoints(profile.slugIn);
  const mediaWidth = trimWidth + 2 * (bleed + slug);
  const mediaHeight = trimHeight + 2 * (bleed + slug);
  const bleedX = slug;
  const bleedY = slug;
  const trimX = slug + bleed;
  const trimY = slug + bleed;

  return {
    profile,
    bleed,
    safe,
    slug,
    trim: {
      x: trimX,
      y: trimY,
      width: trimWidth,
      height: trimHeight
    },
    bleedBox: {
      x: bleedX,
      y: bleedY,
      width: trimWidth + 2 * bleed,
      height: trimHeight + 2 * bleed
    },
    safeBox: {
      x: trimX + safe,
      y: trimY + safe,
      width: trimWidth - 2 * safe,
      height: trimHeight - 2 * safe
    },
    mediaBox: {
      x: 0,
      y: 0,
      width: mediaWidth,
      height: mediaHeight
    }
  };
}
