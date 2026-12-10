"use client";

import Link from "next/link";
import { ProofPreview as PrintPreview } from "./proof-preview";
import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  Box,
  ImagePlus,
  Layers3,
  Lightbulb,
  Loader2,
  Pencil,
  Play,
  Sparkles,
  Wand2,
  Wrench,
  X,
} from "lucide-react";
import {
  PRODUCT_PROFILES,
  type ProductType
} from "@/lib/print/constants";
import {
  getLayoutPages,
  type AssetSlot,
  type LayoutSpec,
  type TextBlock
} from "@/lib/print/layout-helpers";
import type { BriefEnhancementResult } from "@/lib/ai/brief-enhancer";
import {
  makeWorkspaceReducer,
  type ActivePageSide,
  type BriefLayoutHelpers,
  type ChatMessage,
  type CheckoutMode,
  type DesignVariation,
  type LeftPanelTab,
  type PaidSession,
  type ProofApiResponse,
  type SavedDesignSummary,
  type UploadedFile,
  type WorkspaceMode
} from "@/lib/print/workspace-reducer-core";
import type { ExportVaultItem } from "@/lib/print/export-vault";
import { trackEvent, trackEventAndFlush } from "@/lib/analytics/events";
import { getAnalyticsAttribution } from "@/lib/analytics/attribution";
import type { FixPdfResultState } from "./workspace-secondary-tabs";

const WorkspaceSecondaryTabs = lazy(() => import("./workspace-secondary-tabs"));
const WorkspaceRightRail = lazy(() => import("./workspace-right-rail"));

// ── Types & Storage Helpers ───────────────────────────────────────────────────

interface PressForgeWorkspaceProps {
  accountEmail: string | null;
  checkoutSessionId?: string;
  checkoutState?: string;
  initialBrief?: string;
  initialSpec: LayoutSpec;
  initialMode?: WorkspaceMode;
  initialTab?: LeftPanelTab;
}

const CHECKOUT_DRAFT_STORAGE_KEY = "trimproof_checkout_draft_v1";
const GUEST_DRAFT_STORAGE_KEY = "trimproof_guest_draft_v1";
const STASHED_FIX_PDF_STORAGE_KEY = "trimproof_stashed_fix_pdf_v1";
const CHECKOUT_DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

interface StoredCheckoutDraft {
  accountEmail: string;
  savedAt: number;
  brief: string;
  enhancedBrief: BriefEnhancementResult | null;
  spec: LayoutSpec;
  designRationale: string | null;
  currentDesignId: string | null;
  chatMessages: ChatMessage[];
  designVariations: DesignVariation[];
  activeVariationId: string | null;
}

function writeCheckoutDraft(draft: StoredCheckoutDraft) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CHECKOUT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

async function readCheckoutDraft(accountEmail: string, clearOnRead: boolean): Promise<StoredCheckoutDraft | undefined> {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<StoredCheckoutDraft>;
    if (
      typeof parsed.accountEmail !== "string" ||
      parsed.accountEmail.trim().toLowerCase() !== accountEmail.trim().toLowerCase() ||
      typeof parsed.savedAt !== "number" ||
      Date.now() - parsed.savedAt > CHECKOUT_DRAFT_TTL_MS
    ) {
      window.sessionStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
      return undefined;
    }
    const { layoutSpecSchema } = await import("@/lib/print/layout-spec");
    const parsedSpec = layoutSpecSchema.safeParse(parsed.spec);
    if (!parsedSpec.success) {
      window.sessionStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
      return undefined;
    }
    if (clearOnRead) {
      window.sessionStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
    }
    const variations = Array.isArray(parsed.designVariations)
      ? parsed.designVariations
          .filter((v): v is DesignVariation => Boolean(v && typeof v.id === "string" && layoutSpecSchema.safeParse(v.layoutSpec).success))
          .map((v) => ({ ...v, proof: undefined }))
      : [];
    const messages = Array.isArray(parsed.chatMessages)
      ? parsed.chatMessages.filter(
          (m): m is ChatMessage =>
            Boolean(m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        )
      : [];
    return {
      accountEmail: parsed.accountEmail,
      savedAt: parsed.savedAt,
      brief: typeof parsed.brief === "string" && parsed.brief.trim() ? parsed.brief : "",
      enhancedBrief: (parsed.enhancedBrief as BriefEnhancementResult | null) ?? null,
      spec: parsedSpec.data,
      designRationale: typeof parsed.designRationale === "string" ? parsed.designRationale : null,
      currentDesignId: typeof parsed.currentDesignId === "string" ? parsed.currentDesignId : null,
      chatMessages: messages,
      designVariations: variations,
      activeVariationId: typeof parsed.activeVariationId === "string" ? parsed.activeVariationId : null
    };
  } catch {
    return undefined;
  }
}

function saveGuestDraft(brief: string, spec: LayoutSpec) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GUEST_DRAFT_STORAGE_KEY,
      JSON.stringify({ savedAt: Date.now(), brief, spec })
    );
  } catch {
    // Ignore localStorage restrictions.
  }
}

async function consumeGuestDraft(): Promise<{ brief: string; spec: LayoutSpec } | undefined> {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(GUEST_DRAFT_STORAGE_KEY);
    if (!raw) return undefined;
    window.localStorage.removeItem(GUEST_DRAFT_STORAGE_KEY);
    const parsed = JSON.parse(raw) as { savedAt?: number; brief?: string; spec?: unknown };
    if (typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000) {
      return undefined;
    }
    const { layoutSpecSchema } = await import("@/lib/print/layout-spec");
    const specRes = layoutSpecSchema.safeParse(parsed.spec);
    if (!specRes.success) return undefined;
    return {
      brief: typeof parsed.brief === "string" ? parsed.brief : "",
      spec: specRes.data
    };
  } catch {
    return undefined;
  }
}

function base64ToFile(base64: string, fileName: string): File {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], fileName, { type: "application/pdf" });
}

function parseCsvRows(csvText: string) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const rows: Array<{ name: string; title?: string; email?: string; phone?: string; qrUrl?: string }> = [];
  const startIdx = /^name\s*,/i.test(lines[0]) ? 1 : 0;
  for (let i = startIdx; i < lines.length && rows.length < 25; i += 1) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/^["']|["']$/g, ""));
    if (!cols[0]) continue;
    rows.push({
      name: cols[0].slice(0, 80),
      title: cols[1]?.slice(0, 100) || undefined,
      email: cols[2]?.slice(0, 120) || undefined,
      phone: cols[3]?.slice(0, 40) || undefined,
      qrUrl: cols[4]?.slice(0, 400) || undefined
    });
  }
  return rows;
}

// ── Main Component ─────────────────────────────────────────────────────────────

export function PressForgeWorkspace({
  accountEmail,
  checkoutSessionId,
  checkoutState,
  initialBrief,
  initialMode = "dummy",
  initialSpec,
  initialTab = "brief",
}: PressForgeWorkspaceProps) {
  const isAuthenticated = Boolean(accountEmail);
  const briefHelpersRef = useRef<BriefLayoutHelpers>({});
  const reducer = useMemo(() => makeWorkspaceReducer(() => briefHelpersRef.current), []);
  const [state, rawDispatch] = useReducer(reducer, {
    mode: initialMode,
    brief: initialBrief ?? "Create a premium business card for a modern tech startup. Clean, minimalist design with bold typography.",
    enhancedBrief: null,
    productType: initialSpec.productType,
    printProfile: initialSpec.printProfile,
    pdfxLevel: initialSpec.pdfxLevel,
    cropMarks: initialSpec.cropMarks,
    spec: initialSpec,
    activeSide: "front",
    selectedBlockId: initialSpec.textBlocks[0]?.id ?? null,
    proof: undefined,
    error: undefined,
    authPromptReason: undefined,
    checkoutPending: undefined,
    accessPending: false,
    portalPending: false,
    accessMessage: undefined,
    paidSession: undefined,
    sessionPending: Boolean(checkoutSessionId),
    isPending: false,
    isEnhancing: false,
    isGenerating: false,
    uploadedFiles: [],
    designVariations: [],
    chatMessages: [],
    activeVariationId: null,
    designRationale: null,
    leftPanelTab: initialTab,
    enhanceError: null,
    chatError: null,
    isChatPending: false,
    savedDesigns: [],
    currentDesignId: null,
    designName: "",
    clientName: "",
    jobName: "",
    isSaving: false,
    isLoadingDesigns: false,
    saveMessage: null,
    vaultExports: [],
    freeAiPreviewsRemaining: 3,
    shareUrl: null,
  });

  // Local UI state for QR builder, Fix-PDF tool, and CSV batch export
  const [qrInputUrl, setQrInputUrl] = useState("https://trimproof.com");
  const [fixPdfFile, setFixPdfFile] = useState<File | null>(null);
  const [fixPdfProduct, setFixPdfProduct] = useState<string>("auto");
  const [fixPdfBleedMode, setFixPdfBleedMode] = useState<"mirror" | "extend">("mirror");
  const [fixPdfPending, setFixPdfPending] = useState(false);
  const [fixPdfResult, setFixPdfResult] = useState<FixPdfResultState | null>(null);
  const [csvBatchPending, setCsvBatchPending] = useState(false);
  const [csvBatchResult, setCsvBatchResult] = useState<{ downloadUrl?: string; cardCount?: number; error?: string } | null>(null);
  const [sharePending, setSharePending] = useState(false);
  const [rightRailReady, setRightRailReady] = useState(false);

  const chatInputRef = useRef<HTMLInputElement>(null);
  const briefTextareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fixPdfInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  function ensureBriefHelpersLoaded() {
    if (briefHelpersRef.current.deriveLayoutSpecFromBrief) {
      return;
    }
    void import("@/lib/print/brief-layout").then((mod) => {
      briefHelpersRef.current = {
        deriveLayoutSpecFromBrief: mod.deriveLayoutSpecFromBrief,
        deriveBackPageForSpec: mod.deriveBackPageForSpec
      };
    });
  }

  useEffect(() => {
    // Wait until after unthrottled initial paint so Lantern LCP excludes the deferred right rail chunk.
    const railTimer = setTimeout(() => setRightRailReady(true), 450);
    const briefTimer = setTimeout(ensureBriefHelpersLoaded, 1200);
    return () => {
      clearTimeout(railTimer);
      clearTimeout(briefTimer);
    };
  }, []);

  function dispatch(action: Parameters<typeof rawDispatch>[0]) {
    const needsHelpers =
      (action.type === "SET_BRIEF" && !action.derivedSpec) ||
      (action.type === "SET_PRODUCT_TYPE" && !action.derivedSpec) ||
      (action.type === "TOGGLE_BACK_SIDE" && action.enabled && !action.derivedBackPage);
    if (needsHelpers && !briefHelpersRef.current.deriveLayoutSpecFromBrief) {
      void import("@/lib/print/brief-layout").then((mod) => {
        briefHelpersRef.current = {
          deriveLayoutSpecFromBrief: mod.deriveLayoutSpecFromBrief,
          deriveBackPageForSpec: mod.deriveBackPageForSpec
        };
        rawDispatch(action);
      });
      return;
    }
    rawDispatch(action);
  }

  useEffect(() => {
    const el = briefTextareaRef.current;
    if (el && el.value !== state.brief) {
      el.value = state.brief;
    }
  }, [state.brief]);

  function requireAuth(reason: string): boolean {
    if (accountEmail) {
      return true;
    }
    saveGuestDraft(state.brief, state.spec);
    dispatch({ type: "SET_AUTH_PROMPT", reason });
    return false;
  }

  // Restore guest draft right after signup/login or checkout draft after Stripe redirect
  useEffect(() => {
    if (!accountEmail) return;
    let cancelled = false;
    void (async () => {
      if (checkoutSessionId || checkoutState === "cancelled") {
        const restored = await readCheckoutDraft(accountEmail, true);
        if (!cancelled && restored) {
          dispatch({
            type: "RESTORE_CHECKOUT_DRAFT",
            spec: restored.spec,
            brief: restored.brief || state.brief,
            enhancedBrief: restored.enhancedBrief,
            designRationale: restored.designRationale,
            currentDesignId: restored.currentDesignId,
            chatMessages: restored.chatMessages,
            designVariations: restored.designVariations,
            activeVariationId: restored.activeVariationId
          });
        }
        return;
      }
      const guestRestored = await consumeGuestDraft();
      if (!cancelled && guestRestored) {
        dispatch({ type: "SET_SPEC", spec: guestRestored.spec });
        if (guestRestored.brief) {
          dispatch({ type: "SET_BRIEF", brief: guestRestored.brief });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountEmail, checkoutSessionId, checkoutState]);

  // Load stashed PDF from PdfPreflightInspector if user clicked "1-Click Fix This PDF"
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(STASHED_FIX_PDF_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        fileName?: string;
        matchedProduct?: ProductType;
        base64?: string;
        savedAt?: number;
      };
      if (parsed.base64 && parsed.fileName && (!parsed.savedAt || Date.now() - parsed.savedAt < 30 * 60 * 1000)) {
        setFixPdfFile(base64ToFile(parsed.base64, parsed.fileName));
        if (parsed.matchedProduct) {
          setFixPdfProduct(parsed.matchedProduct);
        }
        window.sessionStorage.removeItem(STASHED_FIX_PDF_STORAGE_KEY);
      }
    } catch {
      // Ignore invalid stashed PDF payload.
    }
  }, []);

  // Verify explicit checkoutSessionId or auto-detect active subscription/unused export credit on mount
  useEffect(() => {
    if (!accountEmail) return;
    if (!checkoutSessionId) {
      if (checkoutState === "cancelled") {
        dispatch({ type: "SET_ERROR", error: "Checkout was cancelled. Advanced export is still locked." });
      }
      let cancelled = false;
      const timer = window.setTimeout(() => {
        void (async () => {
          try {
            const response = await fetch("/api/billing/session?active=1");
            if (!response.ok || cancelled) return;
            const payload = (await response.json().catch(() => undefined)) as { paid?: boolean; session?: PaidSession } | undefined;
            if (cancelled || !payload?.session) return;
            dispatch({ type: "SET_PAID_SESSION", paidSession: payload.session });
          } catch {
            // Ignore silent active-session lookup failures.
          }
        })();
      }, 450);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    let cancelled = false;
    dispatch({ type: "SET_SESSION_PENDING", sessionPending: true });
    void (async () => {
      const response = await fetch(`/api/billing/session?session_id=${encodeURIComponent(checkoutSessionId)}`);
      const payload = (await response.json().catch(() => undefined)) as { session?: PaidSession; error?: string } | undefined;
      if (cancelled) return;
      if (!response.ok || !payload?.session) {
        dispatch({ type: "SET_ERROR", error: payload?.error ?? "Checkout could not be verified." });
      } else {
        dispatch({ type: "SET_PAID_SESSION", paidSession: payload.session });
        dispatch({ type: "SET_MODE", mode: "advanced" });
        trackEvent("checkout_verified", { entitlement: payload.session.entitlement });
      }
      dispatch({ type: "SET_SESSION_PENDING", sessionPending: false });
    })();
    return () => {
      cancelled = true;
    };
  }, [accountEmail, checkoutSessionId, checkoutState]);

  // Load uploads, saved designs, and persistent Export Vault on mount when signed in
  useEffect(() => {
    if (!accountEmail) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      void (async () => {
        try {
          const res = await fetch("/api/upload");
          if (res.ok && !cancelled) {
            const data = (await res.json()) as { files: UploadedFile[] };
            dispatch({ type: "SET_UPLOADED_FILES", files: data.files || [] });
          }
        } catch {
          /* noop */
        }
      })();
      void loadSavedDesigns();
      void loadVaultExports();
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountEmail]);

  async function loadSavedDesigns() {
    if (!accountEmail) return;
    dispatch({ type: "SET_IS_LOADING_DESIGNS", isLoading: true });
    try {
      const res = await fetch("/api/designs?limit=20");
      if (res.ok) {
        const data = (await res.json()) as { designs: SavedDesignSummary[] };
        dispatch({ type: "SET_SAVED_DESIGNS", designs: data.designs || [] });
      }
    } catch {
      /* noop */
    } finally {
      dispatch({ type: "SET_IS_LOADING_DESIGNS", isLoading: false });
    }
  }

  async function loadVaultExports() {
    if (!accountEmail) return;
    try {
      const res = await fetch("/api/exports/vault");
      if (res.ok) {
        const data = (await res.json()) as { exports?: ExportVaultItem[]; freeAiPreviewsRemaining?: number };
        dispatch({
          type: "SET_VAULT_DATA",
          exportsList: data.exports ?? [],
          freeAiPreviewsRemaining: data.freeAiPreviewsRemaining
        });
      }
    } catch {
      /* noop */
    }
  }

  // ── Save / Load / Delete / Share Designs ────────────────────────────────────

  async function handleSaveDesign() {
    if (state.isSaving || !requireAuth("Save your print layout and revision history to your Trim Proof account.")) return;
    dispatch({ type: "SET_IS_SAVING", isSaving: true });
    dispatch({ type: "SET_SAVE_MESSAGE", message: null });
    const resolvedName =
      state.designName.trim() ||
      (state.enhancedBrief?.brandName
        ? `${state.enhancedBrief.brandName} ${PRODUCT_PROFILES[state.productType].label}`
        : `${state.spec.textBlocks[0]?.content?.slice(0, 40) || "Untitled"} · ${PRODUCT_PROFILES[state.productType].label}`);

    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: state.currentDesignId || undefined,
          name: resolvedName,
          clientName: state.clientName.trim() || undefined,
          jobName: state.jobName.trim() || undefined,
          brief: state.brief,
          enhancedBrief: state.enhancedBrief,
          layoutSpec: state.spec,
          designRationale: state.designRationale ?? undefined,
          productType: state.productType,
          referenceImageUrls: state.uploadedFiles.map((f) => f.url),
          iterationCount: state.designVariations.length + 1
        })
      });
      const data = (await res.json()) as { success: boolean; id: string; error?: string };
      if (data.success && data.id) {
        dispatch({ type: "SET_CURRENT_DESIGN_ID", id: data.id });
        dispatch({ type: "SET_DESIGN_METADATA", designName: resolvedName });
        dispatch({ type: "SET_SAVE_MESSAGE", message: "Design saved." });
        trackEvent("design_generation_completed", { action: "save" });
        void loadSavedDesigns();
      } else {
        dispatch({ type: "SET_SAVE_MESSAGE", message: data.error || "Save failed." });
      }
    } catch {
      dispatch({ type: "SET_SAVE_MESSAGE", message: "Save failed." });
    } finally {
      dispatch({ type: "SET_IS_SAVING", isSaving: false });
    }
  }

  async function handleLoadDesign(designId: string) {
    dispatch({ type: "SET_ERROR", error: undefined });
    try {
      const res = await fetch(`/api/designs?id=${encodeURIComponent(designId)}`);
      const data = (await res.json()) as {
        design?: {
          name: string;
          clientName?: string;
          jobName?: string;
          layoutSpec: LayoutSpec;
          brief: string;
          enhancedBrief: BriefEnhancementResult | null;
          designRationale: string | null;
          productType: string;
          referenceImageUrls: string[];
        };
        error?: string;
      };
      if (data.design) {
        dispatch({
          type: "LOAD_SAVED_DESIGN",
          id: designId,
          name: data.design.name || "",
          clientName: data.design.clientName || "",
          jobName: data.design.jobName || "",
          spec: data.design.layoutSpec,
          brief: data.design.brief || state.brief,
          enhancedBrief: data.design.enhancedBrief ?? null,
          designRationale: data.design.designRationale ?? null
        });
        trackEvent("design_generation_completed", { action: "load" });
      } else {
        dispatch({ type: "SET_ERROR", error: data.error || "Failed to load design." });
      }
    } catch {
      dispatch({ type: "SET_ERROR", error: "Failed to load design." });
    }
  }

  async function handleDeleteDesign(designId: string) {
    try {
      const res = await fetch(`/api/designs?id=${encodeURIComponent(designId)}`, { method: "DELETE" });
      if (res.ok) {
        if (state.currentDesignId === designId) dispatch({ type: "SET_CURRENT_DESIGN_ID", id: null });
        void loadSavedDesigns();
        dispatch({ type: "SET_SAVE_MESSAGE", message: "Design deleted." });
      }
    } catch {
      /* noop */
    }
  }

  async function handleSaveDesignSilent(specOverride?: LayoutSpec, rationaleOverride?: string, existingId?: string | null): Promise<string | null> {
    if (!accountEmail) return null;
    try {
      const targetSpec = specOverride || state.spec;
      const resolvedName =
        state.designName.trim() ||
        (state.enhancedBrief?.brandName
          ? `${state.enhancedBrief.brandName} ${PRODUCT_PROFILES[targetSpec.productType].label}`
          : `Untitled ${PRODUCT_PROFILES[targetSpec.productType].label}`);
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(existingId ? { id: existingId } : {}),
          name: resolvedName,
          clientName: state.clientName.trim() || undefined,
          jobName: state.jobName.trim() || undefined,
          brief: state.brief,
          enhancedBrief: state.enhancedBrief,
          layoutSpec: targetSpec,
          designRationale: rationaleOverride || state.designRationale || undefined,
          productType: targetSpec.productType,
          referenceImageUrls: state.uploadedFiles.map((f) => f.url),
          iterationCount: state.designVariations.length + 1
        })
      });
      const data = (await res.json()) as { success: boolean; id: string };
      if (data.success && data.id) {
        dispatch({ type: "SET_CURRENT_DESIGN_ID", id: data.id });
        void loadSavedDesigns();
        return data.id;
      }
    } catch {
      /* silent */
    }
    return existingId ?? null;
  }

  async function handleCreateShareLink() {
    if (sharePending || !requireAuth("Create a shareable client proof sign-off link.")) return;
    setSharePending(true);
    dispatch({ type: "SET_ERROR", error: undefined });
    try {
      const response = await fetch("/api/designs/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          savedDesignId: state.currentDesignId,
          vaultId: currentProof?.vaultId ?? state.vaultExports[0]?.id ?? null,
          previewUrl: currentProof?.previewUrl,
          backPreviewUrl: currentProof?.backPreviewUrl,
          clientName: state.clientName.trim() || undefined,
          jobName: state.jobName.trim() || state.designName.trim() || undefined,
          layoutSpec: state.spec
        })
      });
      const payload = (await response.json().catch(() => undefined)) as { share?: { url: string }; error?: string } | undefined;
      if (!response.ok || !payload?.share?.url) {
        dispatch({ type: "SET_ERROR", error: payload?.error ?? "Could not create client share link." });
        return;
      }
      dispatch({ type: "SET_SHARE_URL", url: payload.share.url });
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(payload.share.url).catch(() => undefined);
      }
    } finally {
      setSharePending(false);
    }
  }

  // ── AI Brief & Design Generation (Never Auto-Burns Credits!) ───────────────

  async function handleEnhanceBrief() {
    if (!state.brief.trim() || state.isEnhancing) return;
    if (!requireAuth("Enhance your brief with AI and generate custom artwork.")) return;
    dispatch({ type: "SET_IS_ENHANCING", isEnhancing: true });
    dispatch({ type: "SET_ENHANCE_ERROR", error: null });
    trackEvent("brief_enhance_started", { brief_length: state.brief.length });

    try {
      const response = await fetch("/api/brief/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: state.brief,
          productType: state.productType,
          referenceImageDescriptions: state.uploadedFiles.map((f) => f.name)
        })
      });

      if (!response.ok) {
        const err = (await response.json().catch(() => ({ error: "Enhancement failed" }))) as { error?: string };
        throw new Error(err.error || "Enhancement failed");
      }

      const data = (await response.json()) as { success: boolean; enhancement: BriefEnhancementResult };
      dispatch({ type: "SET_ENHANCED_BRIEF", enhancedBrief: data.enhancement });
      trackEvent("brief_enhance_completed", { brand: data.enhancement.brandName });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Failed to enhance brief";
      dispatch({ type: "SET_ENHANCE_ERROR", error: msg });
    } finally {
      dispatch({ type: "SET_IS_ENHANCING", isEnhancing: false });
    }
  }

  async function handleGenerateDesign() {
    if (!state.enhancedBrief || state.isGenerating) return;
    if (!requireAuth("Generate an AI print layout variation.")) return;
    dispatch({ type: "SET_IS_GENERATING", isGenerating: true });
    dispatch({ type: "SET_ERROR", error: undefined });
    trackEvent("design_generation_started", { productType: state.productType });

    try {
      const response = await fetch("/api/design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enhancedBrief: state.enhancedBrief,
          productType: state.productType,
          printProfile: state.printProfile,
          pdfxLevel: state.pdfxLevel,
          cropMarks: state.cropMarks,
          referenceImageUrls: state.uploadedFiles.map((f) => f.url),
          designIteration: state.designVariations.length + 1
        })
      });

      if (!response.ok) {
        const err = (await response.json().catch(() => ({ error: "Design generation failed" }))) as { error?: string };
        throw new Error(err.error || "Design generation failed");
      }

      const data = (await response.json()) as {
        success: boolean;
        designId: string;
        layoutSpec: LayoutSpec;
        designRationale: string;
      };

      const variation: DesignVariation = {
        id: data.designId,
        layoutSpec: data.layoutSpec,
        designRationale: data.designRationale,
        iteration: state.designVariations.length + 1
      };

      dispatch({ type: "ADD_DESIGN_VARIATION", variation });
      dispatch({ type: "SET_ACTIVE_VARIATION", variationId: variation.id });
      dispatch({ type: "SET_SPEC", spec: data.layoutSpec });
      dispatch({ type: "SET_DESIGN_RATIONALE", rationale: data.designRationale });
      trackEvent("design_generation_completed", { designId: data.designId });

      dispatch({ type: "SET_CURRENT_DESIGN_ID", id: null });
      void handleSaveDesignSilent(data.layoutSpec, data.designRationale);

      // NEVER auto-burn paid credits on Draft #1! Only run free watermarked AI preview when in dummy mode.
      if (state.mode === "dummy") {
        await handleGenerateProof(data.layoutSpec, variation.id, { modeOverride: "dummy", previewWithAi: true });
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Design generation failed";
      dispatch({ type: "SET_ERROR", error: msg });
    } finally {
      dispatch({ type: "SET_IS_GENERATING", isGenerating: false });
    }
  }

  const eligibleVaultReexport = state.vaultExports.find(
    (item) =>
      item.exportKind === "studio" &&
      item.canFreeReexport &&
      item.productType === state.spec.productType &&
      ((state.currentDesignId && item.savedDesignId === state.currentDesignId) || !state.currentDesignId)
  );

  async function handleGenerateProof(
    specOverride?: LayoutSpec,
    variationId?: string,
    opts?: { modeOverride?: WorkspaceMode; previewWithAi?: boolean; reexportVaultId?: string }
  ) {
    if (!requireAuth("Generate a watermarked AI proof preview or export a verified ISO PDF/X-1a file.")) return;
    const spec = specOverride || state.spec;
    const targetVariationId = variationId ?? state.activeVariationId;
    const runMode: WorkspaceMode = opts?.modeOverride ?? state.mode;
    const useFreeReexport = Boolean(opts?.reexportVaultId);

    if (runMode === "advanced" && !state.paidSession && !useFreeReexport) {
      dispatch({ type: "SET_ERROR", error: "Clean PDF/X-1a export requires an export credit ($12) or Trim Proof Pro ($49/mo)." });
      return;
    }

    dispatch({ type: "SET_IS_PENDING", isPending: true });
    dispatch({ type: "SET_ERROR", error: undefined });

    try {
      trackEvent(runMode === "dummy" ? "dummy_proof_started" : "proof_export_started", { mode: runMode });
      const response = await fetch("/api/exports/proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: state.brief,
          spec,
          mode: runMode,
          previewWithAi: runMode === "dummy" && opts?.previewWithAi === true,
          savedDesignId: state.currentDesignId ?? undefined,
          reexportVaultId: opts?.reexportVaultId,
          title: state.designName.trim() || undefined,
          checkoutSessionId: useFreeReexport ? undefined : state.paidSession?.id,
          analytics: getAnalyticsAttribution()
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => undefined)) as (ProofApiResponse & { error?: string }) | undefined;
        if (response.status === 422 && payload?.report && payload.productionDownloadLocked === true) {
          if (targetVariationId) {
            dispatch({ type: "UPDATE_VARIATION_PROOF", variationId: targetVariationId, proof: payload });
          } else {
            dispatch({ type: "SET_PROOF", proof: payload });
          }
        }
        throw new Error(payload?.error ?? "Proof generation failed.");
      }

      const payload = (await response.json()) as ProofApiResponse;

      if (targetVariationId) {
        dispatch({ type: "UPDATE_VARIATION_PROOF", variationId: targetVariationId, proof: payload });
      } else {
        dispatch({ type: "SET_PROOF", proof: payload });
      }

      if (runMode === "advanced" && !useFreeReexport && state.paidSession?.entitlement === "export_credit") {
        dispatch({ type: "SET_PAID_SESSION", paidSession: undefined });
      }
      if (runMode === "advanced") {
        void loadVaultExports();
      }

      trackEvent(
        "proof_export_completed",
        { mode: runMode, status: payload.report.status, product_type: spec.productType },
        { skipGtag: payload.analytics?.status === "sent" }
      );
    } catch (error) {
      dispatch({ type: "SET_ERROR", error: error instanceof Error ? error.message : "Proof generation failed." });
    } finally {
      dispatch({ type: "SET_IS_PENDING", isPending: false });
    }
  }

  // ── Uploads & Direct SVG/PNG Logo Placement ────────────────────────────────

  async function handleUpload(file: File) {
    if (!requireAuth("Upload SVG, PNG, JPEG, or WebP logos and reference images.")) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", "reference");

    try {
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      if (!response.ok) {
        const err = (await response.json().catch(() => ({ error: "Upload failed" }))) as { error?: string };
        throw new Error(err.error || "Upload failed");
      }
      const data = (await response.json()) as {
        success: boolean;
        fileId: string;
        url: string;
        originalName: string;
        size: number;
        contentType: string;
        widthPx?: number;
        heightPx?: number;
        isVector?: boolean;
      };
      dispatch({
        type: "ADD_UPLOADED_FILE",
        file: {
          id: data.fileId,
          name: data.originalName,
          url: data.url,
          size: data.size,
          contentType: data.contentType,
          widthPx: data.widthPx,
          heightPx: data.heightPx,
          isVector: data.isVector
        }
      });
      trackEvent("reference_image_uploaded", { file_type: data.contentType });
    } catch (error) {
      dispatch({ type: "SET_ERROR", error: error instanceof Error ? error.message : "Upload failed." });
    }
  }

  async function handleDeleteUpload(fileId: string) {
    try {
      const response = await fetch(`/api/upload?file_id=${encodeURIComponent(fileId)}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error("Upload could not be deleted.");
      }
      dispatch({ type: "REMOVE_UPLOADED_FILE", fileId });
    } catch (error) {
      dispatch({ type: "SET_ERROR", error: error instanceof Error ? error.message : "Upload could not be deleted." });
    }
  }

  function placeLogoOnCanvas(file: UploadedFile) {
    const profile = PRODUCT_PROFILES[state.spec.productType];
    const logoWidth = Number(Math.min(profile.trimWidthIn * 0.24, 1.35).toFixed(2));
    const logoHeight = Number((logoWidth * 0.65).toFixed(2));
    const logoX = Number(Math.max(profile.safeMarginIn, profile.trimWidthIn - profile.safeMarginIn - logoWidth).toFixed(2));
    const logoY = Number(Math.max(profile.safeMarginIn, profile.trimHeightIn - profile.safeMarginIn - logoHeight).toFixed(2));

    const newSlot: AssetSlot = {
      id: `logo-${file.id.slice(0, 8)}`,
      kind: "logo",
      prompt: `Uploaded logo ${file.name}`,
      providerHint: "upload",
      sourceUploadId: file.id,
      sourceUploadUrl: file.url,
      x: logoX,
      y: logoY,
      width: logoWidth,
      height: logoHeight,
      minimumDpi: 300
    };

    const mergeSlots = (slots: AssetSlot[]) => [...slots.filter((s) => s.kind !== "logo"), newSlot];
    if (state.activeSide === "back" && state.spec.backPage) {
      dispatch({
        type: "SET_SPEC",
        spec: {
          ...state.spec,
          backPage: { ...state.spec.backPage, assetSlots: mergeSlots(state.spec.backPage.assetSlots) }
        }
      });
    } else {
      dispatch({
        type: "SET_SPEC",
        spec: { ...state.spec, assetSlots: mergeSlots(state.spec.assetSlots) }
      });
    }
    dispatch({ type: "SET_SAVE_MESSAGE", message: `Placed "${file.name}" logo onto ${state.activeSide} page.` });
  }

  function addVectorQrCode() {
    const payload = qrInputUrl.trim();
    if (!payload) return;
    const profile = PRODUCT_PROFILES[state.spec.productType];
    const sizeIn = Number(Math.min(0.85, Math.max(0.55, profile.trimWidthIn * 0.14)).toFixed(2));
    const qrX = Number(Math.max(profile.safeMarginIn, profile.trimWidthIn - profile.safeMarginIn - sizeIn).toFixed(2));
    const qrY = Number(profile.safeMarginIn.toFixed(2));

    const qrSlot: AssetSlot = {
      id: `qr-${state.activeSide}`,
      kind: "qr",
      prompt: payload,
      providerHint: "vector",
      qrPayload: payload,
      x: qrX,
      y: qrY,
      width: sizeIn,
      height: sizeIn,
      minimumDpi: 300
    };

    const mergeQr = (slots: AssetSlot[]) => [...slots.filter((s) => s.kind !== "qr"), qrSlot];
    if (state.activeSide === "back" && state.spec.backPage) {
      dispatch({
        type: "SET_SPEC",
        spec: {
          ...state.spec,
          backPage: { ...state.spec.backPage, assetSlots: mergeQr(state.spec.backPage.assetSlots) }
        }
      });
    } else {
      dispatch({
        type: "SET_SPEC",
        spec: { ...state.spec, assetSlots: mergeQr(state.spec.assetSlots) }
      });
    }
    dispatch({ type: "SET_SAVE_MESSAGE", message: `Added 100% K vector QR code (${sizeIn} × ${sizeIn} in) on ${state.activeSide} side.` });
  }

  // ── 1-Click Fix My Existing PDF ────────────────────────────────────────────

  async function handleFixPdfSubmit(runMode: "preview" | "export") {
    if (!fixPdfFile || fixPdfPending) return;
    if (!requireAuth("Sign in or create a free account to run 1-click PDF/X-1a bleed & CMYK repair.")) return;
    if (runMode === "export" && !state.paidSession) {
      dispatch({ type: "SET_ERROR", error: "Clean PDF/X-1a export requires a $12 export credit or Trim Proof Pro ($49/mo)." });
      return;
    }

    setFixPdfPending(true);
    setFixPdfResult(null);
    dispatch({ type: "SET_ERROR", error: undefined });

    try {
      const formData = new FormData();
      formData.append("file", fixPdfFile);
      formData.append("mode", runMode);
      formData.append("printProfile", state.printProfile);
      formData.append("cropMarks", String(state.cropMarks));
      formData.append("bleedMode", fixPdfBleedMode);
      if (fixPdfProduct !== "auto") {
        formData.append("targetProductType", fixPdfProduct);
      }
      if (runMode === "export" && state.paidSession?.id) {
        formData.append("checkoutSessionId", state.paidSession.id);
      }

      const response = await fetch("/api/exports/fix-pdf", { method: "POST", body: formData });
      const payload = (await response.json().catch(() => undefined)) as {
        previewUrl?: string;
        backPreviewUrl?: string;
        downloadUrl?: string;
        sourceUrl?: string;
        reportUrl?: string;
        pageCount?: number;
        trimWidthIn?: number;
        trimHeightIn?: number;
        productionDownloadLocked?: boolean;
        error?: string;
      } | undefined;

      if (!response.ok || !payload) {
        setFixPdfResult({
          pageCount: payload?.pageCount ?? 1,
          trimWidthIn: payload?.trimWidthIn ?? 8.5,
          trimHeightIn: payload?.trimHeightIn ?? 11,
          previewUrl: payload?.previewUrl,
          reportUrl: payload?.reportUrl,
          productionDownloadLocked: true,
          error: payload?.error ?? "PDF repair failed."
        });
        return;
      }

      setFixPdfResult({
        previewUrl: payload.previewUrl,
        backPreviewUrl: payload.backPreviewUrl,
        downloadUrl: payload.downloadUrl,
        sourceUrl: payload.sourceUrl,
        reportUrl: payload.reportUrl,
        pageCount: payload.pageCount ?? 1,
        trimWidthIn: payload.trimWidthIn ?? 8.5,
        trimHeightIn: payload.trimHeightIn ?? 11,
        productionDownloadLocked: payload.productionDownloadLocked
      });

      if (runMode === "export") {
        if (state.paidSession?.entitlement === "export_credit") {
          dispatch({ type: "SET_PAID_SESSION", paidSession: undefined });
        }
        void loadVaultExports();
      }
      trackEvent("proof_export_completed", { mode: runMode === "export" ? "advanced" : "dummy", kind: "pdf_fix" });
    } catch {
      setFixPdfResult({ pageCount: 1, trimWidthIn: 8.5, trimHeightIn: 11, error: "Network error during PDF repair." });
    } finally {
      setFixPdfPending(false);
    }
  }

  // ── CSV Team Cards Batching (Pro) ──────────────────────────────────────────

  async function handleCsvBatchUpload(file: File) {
    if (!requireAuth("Batch-export team business cards with Trim Proof Pro.")) return;
    if (!state.paidSession || state.paidSession.entitlement !== "subscription") {
      setCsvBatchResult({ error: "CSV batch export requires an active Trim Proof Pro ($49/mo) subscription." });
      return;
    }
    const text = await file.text();
    const rows = parseCsvRows(text);
    if (rows.length === 0) {
      setCsvBatchResult({ error: "No valid CSV rows found. Format: name,title,email,phone,qrUrl" });
      return;
    }

    setCsvBatchPending(true);
    setCsvBatchResult(null);
    try {
      const response = await fetch("/api/exports/batch-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spec: state.spec,
          rows,
          checkoutSessionId: state.paidSession.id
        })
      });
      const payload = (await response.json().catch(() => undefined)) as { downloadUrl?: string; cardCount?: number; error?: string } | undefined;
      if (!response.ok || !payload?.downloadUrl) {
        setCsvBatchResult({ error: payload?.error ?? "Batch export failed." });
        return;
      }
      setCsvBatchResult({ downloadUrl: payload.downloadUrl, cardCount: payload.cardCount });
      void loadVaultExports();
    } finally {
      setCsvBatchPending(false);
    }
  }

  // ── AI Design Chat & Checkout ──────────────────────────────────────────────

  async function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = chatInputRef.current;
    if (!input?.value.trim() || state.isChatPending) return;
    if (!requireAuth("Chat with the AI print designer to refine typography, layout, and artwork.")) return;

    const userMessage: ChatMessage = { role: "user", content: input.value.trim() };
    dispatch({ type: "ADD_CHAT_MESSAGE", message: userMessage });
    dispatch({ type: "SET_IS_CHAT_PENDING", isChatPending: true });
    dispatch({ type: "SET_CHAT_ERROR", error: null });
    input.value = "";

    const activeVariation = state.designVariations.find((v) => v.id === state.activeVariationId);
    const currentMessages = [...state.chatMessages, userMessage];
    const baseSpec = activeVariation?.layoutSpec || state.spec;

    try {
      const response = await fetch("/api/design/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: currentMessages,
          context: {
            brief: state.brief,
            enhancedBrief: state.enhancedBrief || undefined,
            currentSpec: baseSpec,
            designRationale: activeVariation?.designRationale || state.designRationale || undefined,
            iteration: state.designVariations.length + 1,
            productType: state.productType
          }
        })
      });

      if (!response.ok) {
        const err = (await response.json().catch(() => ({ error: "Chat failed" }))) as { error?: string };
        throw new Error(err.error || "Chat failed");
      }

      const data = (await response.json()) as {
        success: boolean;
        message: string;
        specChanges?: Partial<Omit<LayoutSpec, "backPage">> & { backPage?: LayoutSpec["backPage"] | null };
        newAssetSlots?: LayoutSpec["assetSlots"];
        newTextBlocks?: LayoutSpec["textBlocks"];
        newStyleDirection?: string;
        suggestedAction?: string;
      };

      dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: data.message } });

      if (data.specChanges || data.newTextBlocks || data.newAssetSlots || data.newStyleDirection) {
        const specPatch = { ...data.specChanges };
        const clearBack = specPatch.backPage === null;
        if (clearBack) {
          delete specPatch.backPage;
        }
        const updatedSpec: LayoutSpec = {
          ...baseSpec,
          ...(specPatch as Partial<LayoutSpec>),
          ...(data.newTextBlocks ? { textBlocks: data.newTextBlocks } : {}),
          ...(data.newAssetSlots ? { assetSlots: data.newAssetSlots } : {}),
          ...(data.newStyleDirection ? { styleDirection: data.newStyleDirection } : {})
        };
        if (clearBack) {
          delete updatedSpec.backPage;
        }

        dispatch({ type: "SET_SPEC", spec: updatedSpec });
        const newVariation: DesignVariation = {
          id: crypto.randomUUID?.() || `var-${Date.now()}`,
          layoutSpec: updatedSpec,
          designRationale: data.message,
          iteration: state.designVariations.length + 1
        };
        dispatch({ type: "ADD_DESIGN_VARIATION", variation: newVariation });
        dispatch({ type: "SET_ACTIVE_VARIATION", variationId: newVariation.id });
        void handleSaveDesignSilent(updatedSpec, data.message, state.currentDesignId);
      }

      if (data.suggestedAction === "regenerate") {
        await handleGenerateDesign();
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Chat failed";
      dispatch({ type: "SET_CHAT_ERROR", error: msg });
    } finally {
      dispatch({ type: "SET_IS_CHAT_PENDING", isChatPending: false });
    }
  }

  async function startCheckout(mode: CheckoutMode) {
    if (!requireAuth(`Sign in or create an account to purchase ${mode === "payment" ? "a $12 export credit" : "Trim Proof Pro ($49/mo)"}.`)) return;
    dispatch({ type: "SET_ERROR", error: undefined });
    dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: undefined });
    dispatch({ type: "SET_CHECKOUT_PENDING", checkoutPending: mode });
    try {
      const persistedDesignId = await handleSaveDesignSilent(state.spec, state.designRationale ?? undefined, state.currentDesignId);
      writeCheckoutDraft({
        accountEmail: accountEmail!.toLowerCase(),
        savedAt: Date.now(),
        brief: state.brief,
        enhancedBrief: state.enhancedBrief,
        spec: state.spec,
        designRationale: state.designRationale,
        currentDesignId: persistedDesignId,
        chatMessages: state.chatMessages,
        designVariations: state.designVariations,
        activeVariationId: state.activeVariationId
      });

      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email: accountEmail!.toLowerCase(), analytics: getAnalyticsAttribution() })
      });
      const payload = (await response.json().catch(() => undefined)) as { url?: string; error?: string; analytics?: { status?: string } } | undefined;
      if (!response.ok || !payload?.url) {
        dispatch({ type: "SET_ERROR", error: payload?.error ?? "Stripe checkout could not start." });
        return;
      }
      await trackEventAndFlush("checkout_started", { mode }, { skipGtag: payload.analytics?.status === "sent" });
      window.location.href = payload.url;
    } finally {
      dispatch({ type: "SET_CHECKOUT_PENDING", checkoutPending: undefined });
    }
  }

  async function sendAccessLink() {
    if (!accountEmail) return;
    dispatch({ type: "SET_ERROR", error: undefined });
    dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: undefined });
    dispatch({ type: "SET_ACCESS_PENDING", accessPending: true });
    try {
      const response = await fetch("/api/billing/access-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: accountEmail.toLowerCase() })
      });
      const payload = (await response.json().catch(() => undefined)) as { matched?: boolean; error?: string; email?: { sent?: boolean } } | undefined;
      if (!response.ok) {
        dispatch({ type: "SET_ERROR", error: payload?.error ?? "Access link request failed." });
        return;
      }
      if (payload?.matched && payload.email?.sent === true) {
        dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: "Access link sent. Check your inbox." });
      } else if (payload?.matched) {
        dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: "Access was found, but email delivery is not configured." });
      } else {
        dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: "No unused credit or active subscription was found for that email." });
      }
    } finally {
      dispatch({ type: "SET_ACCESS_PENDING", accessPending: false });
    }
  }

  async function manageSubscription() {
    if (!state.paidSession || state.paidSession.entitlement !== "subscription") {
      dispatch({ type: "SET_ERROR", error: "Verify a Pro checkout session before opening subscription management." });
      return;
    }
    dispatch({ type: "SET_PORTAL_PENDING", portalPending: true });
    try {
      const response = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: state.paidSession.id })
      });
      const payload = (await response.json().catch(() => undefined)) as { url?: string; error?: string } | undefined;
      if (!response.ok || !payload?.url) {
        dispatch({ type: "SET_ERROR", error: payload?.error ?? "Subscription management could not start." });
        return;
      }
      await trackEventAndFlush("subscription_portal_started", { entitlement: "subscription" });
      window.location.href = payload.url;
    } finally {
      dispatch({ type: "SET_PORTAL_PENDING", portalPending: false });
    }
  }

  const activeVariation = state.designVariations.find((v) => v.id === state.activeVariationId);
  const currentProof = activeVariation
    ? (JSON.stringify(activeVariation.layoutSpec) === JSON.stringify(state.spec) ? activeVariation.proof : undefined)
    : state.proof;
  const pages = getLayoutPages(state.spec);
  const activePageBlocks =
    state.activeSide === "back" && state.spec.backPage ? state.spec.backPage.textBlocks : state.spec.textBlocks;
  const selectedBlock: TextBlock | undefined =
    activePageBlocks.find((b) => b.id === state.selectedBlockId) ?? activePageBlocks[0];
  const advancedLocked = state.mode === "advanced" && !state.paidSession && !eligibleVaultReexport;
  const currentAppReturnPath = `/app?product=${encodeURIComponent(state.productType)}${state.leftPanelTab === "fix_pdf" ? "&tab=fix_pdf" : ""}`;

  return (
    <main className="min-h-screen overflow-auto p-2 text-foreground xl:h-screen xl:overflow-hidden">
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1600px] flex-col overflow-hidden rounded-[8px] border border-border bg-surface shadow-[0_20px_70px_oklch(0.18_0.02_252_/_0.12)] xl:h-full">
        {/* Header */}
        <header className="flex min-h-14 shrink-0 flex-col gap-2 border-b border-border bg-surface px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
          <Link className="flex items-center gap-3" href="/" prefetch={false}>
            <div className="grid h-9 w-9 place-items-center rounded-[8px] bg-surface-ink text-white">
              <Box aria-hidden className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-surface-ink">Trim Proof</h1>
              <p className="text-xs font-medium text-muted">Print-ready PDF/X-1a:2001 prepress studio</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted sm:gap-2.5">
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1 text-surface-ink">
              {PRODUCT_PROFILES[state.productType].label}
            </span>
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1">
              {pages.length > 1 ? "2-Sided" : "1-Sided"} · Vector Text
            </span>
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1">{state.spec.pdfxLevel}</span>
            <Link className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink" href="/tools" prefetch={false}>
              Print guides
            </Link>
            <Link className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink" href="/terms" prefetch={false}>
              Terms
            </Link>
            {isAuthenticated ? (
              <button
                className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink"
                type="button"
                onClick={() => {
                  void fetch("/api/auth/logout", { method: "POST" }).finally(() => {
                    window.location.assign("/");
                  });
                }}
              >
                Sign out
              </button>
            ) : (
              <Link
                className="rounded-[6px] bg-surface-ink px-3 py-1 font-bold text-white transition hover:opacity-92"
                href={`/signup?intent=demo&next=${encodeURIComponent(currentAppReturnPath)}`}
                onClick={() => saveGuestDraft(state.brief, state.spec)}
                prefetch={false}
              >
                Create free account
              </Link>
            )}
          </div>
        </header>

        {/* Progressive Onboarding Inline Auth Prompt Banner */}
        {state.authPromptReason && !isAuthenticated ? (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-brand/30 bg-brand-soft px-4 py-2.5 text-xs">
            <p className="font-semibold text-surface-ink">
              <strong className="text-brand">Save your draft &amp; continue:</strong> {state.authPromptReason}
            </p>
            <div className="flex items-center gap-2">
              <Link
                className="rounded-[6px] bg-accent px-3 py-1.5 font-bold text-accent-ink"
                href={`/signup?intent=demo&next=${encodeURIComponent(currentAppReturnPath)}`}
                onClick={() => saveGuestDraft(state.brief, state.spec)}
                prefetch={false}
              >
                Create free account
              </Link>
              <Link
                className="rounded-[6px] border border-border bg-surface px-3 py-1.5 font-bold text-surface-ink"
                href={`/login?next=${encodeURIComponent(currentAppReturnPath)}`}
                onClick={() => saveGuestDraft(state.brief, state.spec)}
                prefetch={false}
              >
                Sign in / Magic link
              </Link>
              <button
                aria-label="Dismiss account prompt"
                className="rounded-[6px] p-1 text-muted hover:text-surface-ink"
                onClick={() => dispatch({ type: "SET_AUTH_PROMPT", reason: undefined })}
                type="button"
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Error banner */}
        {state.error ? (
          <div className="flex shrink-0 items-center justify-between border-b border-danger/30 bg-danger/10 px-4 py-2 text-sm font-semibold text-danger">
            <span>{state.error}</span>
            <button
              aria-label="Dismiss error notification"
              className="text-danger/70 hover:text-danger"
              onClick={() => dispatch({ type: "SET_ERROR", error: undefined })}
              type="button"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {state.sessionPending ? (
          <div className="shrink-0 border-b border-brand/20 bg-brand-soft px-4 py-2 text-sm font-semibold text-brand">
            Verifying checkout session...
          </div>
        ) : null}

        {/* Main 3-Pane Studio */}
        <div className="flex min-h-0 flex-1 flex-col overflow-visible xl:flex-row xl:overflow-hidden">
          {/* LEFT PANEL */}
          <aside aria-label="Design controls and print settings" className="flex w-full shrink-0 flex-col overflow-hidden bg-surface-strong/75 xl:w-[360px]">
            <div className="flex shrink-0 border-b border-border">
              {([
                ["brief", "Brief", Sparkles],
                ["canvas", "Edit", Pencil],
                ["uploads", "Assets", ImagePlus],
                ["fix_pdf", "Fix PDF", Wrench],
                ["specs", "Specs", Layers3]
              ] as const).map(([tab, label, Icon]) => (
                <button
                  key={tab}
                  className={`flex flex-1 items-center justify-center gap-1 px-1.5 py-2.5 text-[11px] font-semibold transition ${
                    state.leftPanelTab === tab
                      ? "border-b-2 border-accent bg-accent/5 text-accent"
                      : "text-muted hover:text-surface-ink"
                  }`}
                  onClick={() => dispatch({ type: "SET_LEFT_PANEL_TAB", tab })}
                  type="button"
                >
                  <Icon aria-hidden className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-auto">
              {/* TAB 1: BRIEF */}
              {state.leftPanelTab === "brief" && (
                <div className="space-y-3 p-3">
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-design-brief">
                      Design Brief
                    </label>
                    <p className="mt-1 rounded-[8px] border border-border/70 bg-background/70 px-3 py-2 text-sm leading-5 text-muted">
                      Describe your print piece, brand name, offer, contact copy, or style direction below to update live vector typography, bleed, and prepress specs.
                    </p>
                    <textarea
                      ref={briefTextareaRef}
                      id="workspace-design-brief"
                      defaultValue={state.brief}
                      onFocus={ensureBriefHelpersLoaded}
                      onChange={(e) => dispatch({ type: "SET_BRIEF", brief: e.target.value })}
                      className="mt-2 h-16 w-full resize-none rounded-[8px] border border-border bg-surface p-2.5 text-sm leading-5 text-surface-ink shadow-sm focus:border-accent focus:outline-none sm:h-[clamp(5rem,14vh,7rem)] sm:p-3"
                      placeholder="Describe what you want to create..."
                    />
                  </div>

                  <button
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-accent px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    disabled={state.isEnhancing || state.brief.trim().length < 3}
                    onClick={handleEnhanceBrief}
                    type="button"
                  >
                    {state.isEnhancing ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Wand2 aria-hidden className="h-4 w-4" />}
                    {state.isEnhancing ? "Enhancing..." : "Enhance with AI"}
                  </button>

                  {state.enhanceError ? (
                    <div className="rounded-[8px] border border-danger/30 bg-danger/5 p-3 text-xs text-danger">{state.enhanceError}</div>
                  ) : null}

                  {state.enhancedBrief ? (
                    <div className="space-y-3 rounded-[8px] border border-accent/30 bg-accent/5 p-3">
                      <div className="flex items-center gap-2">
                        <Lightbulb aria-hidden className="h-4 w-4 text-accent" />
                        <h2 className="font-display text-sm font-semibold text-accent">AI Enhancement</h2>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="font-semibold text-muted">Brand:</span>{" "}
                          <span className="text-surface-ink">{state.enhancedBrief.brandName}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Style:</span>{" "}
                          <span className="text-surface-ink">{state.enhancedBrief.styleDirection}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Palette:</span>{" "}
                          <span className="text-surface-ink">{state.enhancedBrief.colorPalette.name}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Headline:</span>{" "}
                          <span className="text-surface-ink">{state.enhancedBrief.suggestedContent.headline}</span>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {state.enhancedBrief ? (
                    <button
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                      disabled={state.isGenerating}
                      onClick={handleGenerateDesign}
                      type="button"
                    >
                      {state.isGenerating ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Play aria-hidden className="h-4 w-4" />}
                      {state.isGenerating ? "Generating draft..." : "Generate AI Design Draft"}
                    </button>
                  ) : null}
                </div>
              )}

              {/* SECONDARY TABS (LAZY-LOADED TO KEEP /app INITIAL BUNDLE LIGHTWEIGHT) */}
              {state.leftPanelTab !== "brief" ? (
                <Suspense fallback={<div className="p-4 text-xs font-medium text-muted">Loading panel controls...</div>}>
                  <WorkspaceSecondaryTabs
                    activePageBlocks={activePageBlocks}
                    addVectorQrCode={addVectorQrCode}
                    csvBatchPending={csvBatchPending}
                    csvBatchResult={csvBatchResult}
                    csvInputRef={csvInputRef}
                    dispatch={dispatch}
                    fileInputRef={fileInputRef}
                    fixPdfBleedMode={fixPdfBleedMode}
                    fixPdfFile={fixPdfFile}
                    fixPdfInputRef={fixPdfInputRef}
                    fixPdfPending={fixPdfPending}
                    fixPdfProduct={fixPdfProduct}
                    fixPdfResult={fixPdfResult}
                    handleCsvBatchUpload={handleCsvBatchUpload}
                    handleDeleteUpload={handleDeleteUpload}
                    handleFixPdfSubmit={handleFixPdfSubmit}
                    handleUpload={handleUpload}
                    pagesCount={pages.length}
                    placeLogoOnCanvas={placeLogoOnCanvas}
                    qrInputUrl={qrInputUrl}
                    selectedBlock={selectedBlock}
                    setFixPdfBleedMode={setFixPdfBleedMode}
                    setFixPdfFile={setFixPdfFile}
                    setFixPdfProduct={setFixPdfProduct}
                    setFixPdfResult={setFixPdfResult}
                    setQrInputUrl={setQrInputUrl}
                    state={state}
                    tab={state.leftPanelTab}
                  />
                </Suspense>
              ) : null}
            </div>
          </aside>

          {/* CENTER: LIVE 2-SIDED INTERACTIVE CANVAS + RENDERED PROOF */}
          <PrintPreview
            activeSide={state.activeSide}
            backPreviewUrl={currentProof?.backPreviewUrl}
            demoArtWatermarked={currentProof?.demoArtWatermarked}
            onSelectBlock={(blockId) => dispatch({ type: "SET_SELECTED_BLOCK", blockId })}
            onSideChange={(side: ActivePageSide) => dispatch({ type: "SET_ACTIVE_SIDE", side })}
            previewUrl={currentProof?.previewUrl}
            selectedBlockId={state.selectedBlockId}
            spec={state.spec}
          />

          {/* RIGHT PANEL: POST-LCP LAZY-LOADED AI CHAT + EXPORT + VAULT + CLIENT SHARE + BILLING */}
          {rightRailReady ? (
            <Suspense
              fallback={
                <aside
                  aria-label="AI design chat, exports, and billing"
                  className="flex min-h-[320px] w-full shrink-0 items-center justify-center bg-surface-strong/75 p-6 text-xs text-muted xl:w-[390px]"
                >
                  Loading export &amp; AI studio panel...
                </aside>
              }
            >
              <WorkspaceRightRail
                accountEmail={accountEmail}
                advancedLocked={advancedLocked}
                chatInputRef={chatInputRef}
                currentAppReturnPath={currentAppReturnPath}
                currentProof={currentProof}
                dispatch={dispatch}
                eligibleVaultReexport={eligibleVaultReexport}
                handleChatSubmit={handleChatSubmit}
                handleCreateShareLink={handleCreateShareLink}
                handleDeleteDesign={handleDeleteDesign}
                handleGenerateProof={handleGenerateProof}
                handleLoadDesign={handleLoadDesign}
                handleSaveDesign={handleSaveDesign}
                isAuthenticated={isAuthenticated}
                manageSubscription={manageSubscription}
                onSaveGuestDraft={saveGuestDraft}
                sendAccessLink={sendAccessLink}
                sharePending={sharePending}
                startCheckout={startCheckout}
                state={state}
              />
            </Suspense>
          ) : (
            <aside
              aria-label="AI design chat, exports, and billing"
              className="flex min-h-[320px] w-full shrink-0 items-center justify-center bg-surface-strong/75 p-6 text-xs text-muted xl:w-[390px]"
            >
              Preparing studio export controls...
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
