import { safeInternalPath } from "@/lib/security/navigation";

export const POST_VERIFY_NEXT_KEY = "trimproof_post_verify_next";
const POST_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

export function inferPrimaryUseCaseFromNextPath(nextPath: string): string {
  const match = nextPath.match(/[?&]product=([a-z_]+)/i)?.[1]?.toLowerCase();
  if (match === "flyer") return "flyers";
  if (match === "poster") return "posters";
  if (match === "brochure") return "brochures";
  if (match === "postcard") return "postcards";
  if (match === "letterhead") return "letterhead";
  if (match === "rack_card") return "rack_cards";
  if (match === "door_hanger") return "door_hangers";
  if (match === "eddm_flat") return "eddm_flats";
  if (nextPath.includes("tab=fix_pdf")) return "pdf_preflight";
  return "business_cards";
}

export function rememberPostVerifyNextPath(nextPath: string) {
  if (!nextPath || nextPath === "/app" || typeof window === "undefined") {
    return;
  }
  const serialized = JSON.stringify({
    path: safeInternalPath(nextPath),
    expiresAt: Date.now() + POST_VERIFY_TTL_MS
  });
  try {
    window.localStorage.setItem(POST_VERIFY_NEXT_KEY, serialized);
  } catch {
    // localStorage may be unavailable in strict privacy modes
  }
}

export function consumePostVerifyNextPath(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const raw = window.localStorage.getItem(POST_VERIFY_NEXT_KEY);
    if (!raw) {
      return undefined;
    }
    window.localStorage.removeItem(POST_VERIFY_NEXT_KEY);
    const parsed = JSON.parse(raw) as { path?: string; expiresAt?: number };
    if (typeof parsed?.path === "string" && typeof parsed?.expiresAt === "number" && parsed.expiresAt > Date.now()) {
      return safeInternalPath(parsed.path);
    }
  } catch {
    // ignore storage/parse errors
  }
  return undefined;
}
