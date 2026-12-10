"use client";

import Image from "next/image";
import Link from "next/link";
import { ProofPreview as PrintPreview } from "./proof-preview";
import { useEffect, useReducer, useRef } from "react";
import {
  Box,
  Download,
  ImagePlus,
  Layers3,
  Loader2,
  Mail,
  MessageSquare,
  Play,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  WalletCards,
  Wand2,
  X,
  Palette,
  Lightbulb,
  Save,
  FolderOpen,
  Clock,
} from "lucide-react";
import { PRINT_PROFILES, PRODUCT_PROFILES, type PrintProfileId, type ProductType } from "@/lib/print/constants";
import { layoutSpecSchema, type LayoutSpec } from "@/lib/print/layout-spec";
import type { BriefEnhancementResult } from "@/lib/ai/brief-enhancer";
import {
  workspaceReducer,
  type ChatMessage,
  type CheckoutMode,
  type DesignVariation,
  type PaidSession,
  type PdfxLevel,
  type ProofApiResponse,
  type SavedDesignSummary,
  type UploadedFile,
  type WorkspaceMode
} from "@/lib/print/workspace-state";
import { trackEvent, trackEventAndFlush } from "@/lib/analytics/events";
import { getAnalyticsAttribution } from "@/lib/analytics/attribution";

// ── Types ──────────────────────────────────────────────────────────────────────

interface PressForgeWorkspaceProps {
  accountEmail: string;
  checkoutSessionId?: string;
  checkoutState?: string;
  initialBrief?: string;
  initialSpec: LayoutSpec;
  initialMode?: WorkspaceMode;
}

const CHECKOUT_DRAFT_STORAGE_KEY = "trimproof_checkout_draft_v1";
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
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(CHECKOUT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function readCheckoutDraft(accountEmail: string, clearOnRead: boolean): StoredCheckoutDraft | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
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

// ── Main Component ─────────────────────────────────────────────────────────────

export function PressForgeWorkspace({
  accountEmail,
  checkoutSessionId,
  checkoutState,
  initialBrief,
  initialMode = "dummy",
  initialSpec,
}: PressForgeWorkspaceProps) {
  const [state, dispatch] = useReducer(workspaceReducer, {
    mode: initialMode,
    brief: initialBrief ?? "Create a premium business card for a modern tech startup. Clean, minimalist design with bold typography.",
    enhancedBrief: null,
    productType: initialSpec.productType,
    printProfile: initialSpec.printProfile,
    pdfxLevel: initialSpec.pdfxLevel,
    cropMarks: initialSpec.cropMarks,
    spec: initialSpec,
    proof: undefined,
    error: undefined,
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
    leftPanelTab: "brief",
    enhanceError: null,
    chatError: null,
    isChatPending: false,
    savedDesigns: [],
    currentDesignId: null,
    isSaving: false,
    isLoadingDesigns: false,
    saveMessage: null,
  });

  const chatInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Restore pre-checkout workspace draft on return from Stripe, and verify explicit or active paid entitlement
  useEffect(() => {
    if (checkoutSessionId || checkoutState === "success" || checkoutState === "cancelled") {
      const restored = readCheckoutDraft(accountEmail, checkoutState === "success");
      if (restored) {
        dispatch({
          type: "RESTORE_CHECKOUT_DRAFT",
          spec: restored.spec,
          brief: restored.brief || initialBrief || "Create a premium business card for a modern tech startup.",
          enhancedBrief: restored.enhancedBrief,
          designRationale: restored.designRationale,
          currentDesignId: restored.currentDesignId,
          chatMessages: restored.chatMessages,
          designVariations: restored.designVariations,
          activeVariationId: restored.activeVariationId
        });
      }
    }

    if (!checkoutSessionId) {
      if (checkoutState === "cancelled") {
        dispatch({ type: "SET_ERROR", error: "Checkout was cancelled. Advanced export is still locked." });
      }
      let cancelled = false;
      void (async () => {
        try {
          const response = await fetch("/api/billing/session?active=1");
          if (!response.ok || cancelled) return;
          const payload = (await response.json().catch(() => undefined)) as { paid?: boolean; session?: PaidSession } | undefined;
          if (!cancelled && payload?.paid && payload.session) {
            dispatch({ type: "SET_PAID_SESSION", paidSession: payload.session });
          }
        } catch {
          // Non-blocking background check for returning subscribers / credit holders.
        }
      })();
      return () => {
        cancelled = true;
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
    return () => { cancelled = true; };
  }, [accountEmail, checkoutSessionId, checkoutState, initialBrief]);

  // Load uploads on mount
  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/upload");
        if (res.ok) {
          const data = await res.json() as { files: UploadedFile[] };
          dispatch({ type: "SET_UPLOADED_FILES", files: data.files || [] });
        }
      } catch { /* noop */ }
    })();
  }, []);

  // Load saved designs on mount
  useEffect(() => {
    void loadSavedDesigns();
  }, []);

  async function loadSavedDesigns() {
    dispatch({ type: "SET_IS_LOADING_DESIGNS", isLoading: true });
    try {
      const res = await fetch("/api/designs?limit=20");
      if (res.ok) {
        const data = await res.json() as { designs: SavedDesignSummary[] };
        dispatch({ type: "SET_SAVED_DESIGNS", designs: data.designs || [] });
      }
    } catch { /* noop */ }
    finally { dispatch({ type: "SET_IS_LOADING_DESIGNS", isLoading: false }); }
  }

  // ── Save / Load / Delete Designs ───────────────────────────────────────────

  async function handleSaveDesign() {
    if (state.isSaving) return;
    dispatch({ type: "SET_IS_SAVING", isSaving: true });
    dispatch({ type: "SET_SAVE_MESSAGE", message: null });
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: state.currentDesignId || undefined,
          name: state.enhancedBrief?.brandName
            ? `${state.enhancedBrief.brandName} ${PRODUCT_PROFILES[state.productType].label}`
            : `Untitled ${PRODUCT_PROFILES[state.productType].label}`,
          brief: state.brief,
          enhancedBrief: state.enhancedBrief,
          layoutSpec: state.spec,
          designRationale: state.designRationale,
          productType: state.productType,
          referenceImageUrls: state.uploadedFiles.map(f => f.url),
          iterationCount: state.designVariations.length + 1,
        }),
      });
      const data = await res.json() as { success: boolean; id: string; error?: string };
      if (data.success && data.id) {
        dispatch({ type: "SET_CURRENT_DESIGN_ID", id: data.id });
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
      const data = await res.json() as { design?: { layoutSpec: LayoutSpec; brief: string; enhancedBrief: BriefEnhancementResult | null; designRationale: string | null; productType: string; referenceImageUrls: string[] }; error?: string };
      if (data.design) {
        dispatch({
          type: "LOAD_SAVED_DESIGN",
          id: designId,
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
    } catch { /* noop */ }
  }

  // Silent save used for auto-save after generation, chat updates, or pre-checkout persistence (no UI messages)
  async function handleSaveDesignSilent(specOverride?: LayoutSpec, rationaleOverride?: string, existingId?: string | null) {
    const targetSpec = specOverride || state.spec;
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: existingId || undefined,
          name: state.enhancedBrief?.brandName
            ? `${state.enhancedBrief.brandName} ${PRODUCT_PROFILES[targetSpec.productType].label}`
            : `Untitled ${PRODUCT_PROFILES[targetSpec.productType].label}`,
          brief: state.brief,
          enhancedBrief: state.enhancedBrief,
          layoutSpec: targetSpec,
          designRationale: rationaleOverride || state.designRationale,
          productType: targetSpec.productType,
          referenceImageUrls: state.uploadedFiles.map(f => f.url),
          iterationCount: state.designVariations.length + 1,
        }),
      });
      const data = await res.json() as { success: boolean; id: string };
      if (data.success && data.id) {
        dispatch({ type: "SET_CURRENT_DESIGN_ID", id: data.id });
        void loadSavedDesigns();
      }
    } catch { /* silent */ }
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  async function handleEnhanceBrief() {
    if (!state.brief.trim() || state.isEnhancing) return;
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
          referenceImageDescriptions: state.uploadedFiles.map(f => f.name),
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Enhancement failed" })) as { error?: string };
        throw new Error(err.error || "Enhancement failed");
      }

      const data = await response.json() as { success: boolean; enhancement: BriefEnhancementResult };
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
          referenceImageUrls: state.uploadedFiles.map(f => f.url),
          designIteration: state.designVariations.length + 1,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Design generation failed" })) as { error?: string };
        throw new Error(err.error || "Design generation failed");
      }

      const data = await response.json() as {
        success: boolean;
        designId: string;
        layoutSpec: LayoutSpec;
        designRationale: string;
      };

      const variation: DesignVariation = {
        id: data.designId,
        layoutSpec: data.layoutSpec,
        designRationale: data.designRationale,
        iteration: state.designVariations.length + 1,
      };

      dispatch({ type: "ADD_DESIGN_VARIATION", variation });
      dispatch({ type: "SET_ACTIVE_VARIATION", variationId: variation.id });
      dispatch({ type: "SET_SPEC", spec: data.layoutSpec });
      dispatch({ type: "SET_DESIGN_RATIONALE", rationale: data.designRationale });

      // Auto-generate proof for the design
      await handleGenerateProof(data.layoutSpec, variation.id);

      trackEvent("design_generation_completed", { designId: data.designId });

      // Auto-save the design after generation
      dispatch({ type: "SET_CURRENT_DESIGN_ID", id: null }); // new design, will get new ID on save
      void handleSaveDesignSilent(data.layoutSpec, data.designRationale);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Design generation failed";
      dispatch({ type: "SET_ERROR", error: msg });
    } finally {
      dispatch({ type: "SET_IS_GENERATING", isGenerating: false });
    }
  }

  async function handleGenerateProof(specOverride?: LayoutSpec, variationId?: string) {
    const spec = specOverride || state.spec;
    const targetVariationId = variationId ?? state.activeVariationId;
    if (state.mode === "advanced" && !state.paidSession) {
      dispatch({ type: "SET_ERROR", error: "Advanced export requires a Stripe export credit or subscription first." });
      return;
    }

    dispatch({ type: "SET_IS_PENDING", isPending: true });
    dispatch({ type: "SET_ERROR", error: undefined });

    try {
      trackEvent(state.mode === "dummy" ? "dummy_proof_started" : "proof_export_started", { mode: state.mode });
      const response = await fetch("/api/exports/proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: state.brief,
          spec,
          mode: state.mode,
          checkoutSessionId: state.paidSession?.id,
          analytics: getAnalyticsAttribution(),
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => undefined) as (ProofApiResponse & { error?: string }) | undefined;
        if (response.status === 422 && payload?.report && payload.productionDownloadLocked === true) {
          if (targetVariationId) {
            dispatch({ type: "UPDATE_VARIATION_PROOF", variationId: targetVariationId, proof: payload });
          } else {
            dispatch({ type: "SET_PROOF", proof: payload });
          }
        }
        throw new Error(payload?.error ?? "Proof generation failed.");
      }

      const payload = await response.json() as ProofApiResponse;

      if (targetVariationId) {
        dispatch({ type: "UPDATE_VARIATION_PROOF", variationId: targetVariationId, proof: payload });
      } else {
        dispatch({ type: "SET_PROOF", proof: payload });
      }

      if (state.mode === "advanced" && state.paidSession?.entitlement === "export_credit") {
        dispatch({ type: "SET_PAID_SESSION", paidSession: undefined });
      }

      trackEvent(
        "proof_export_completed",
        { mode: state.mode, status: payload.report.status, product_type: spec.productType },
        { skipGtag: payload.analytics?.status === "sent" }
      );
    } catch (error) {
      dispatch({ type: "SET_ERROR", error: error instanceof Error ? error.message : "Proof generation failed." });
    } finally {
      dispatch({ type: "SET_IS_PENDING", isPending: false });
    }
  }

  async function handleUpload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", "reference");

    try {
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Upload failed" })) as { error?: string };
        throw new Error(err.error || "Upload failed");
      }
      const data = await response.json() as { success: boolean; fileId: string; url: string; originalName: string; size: number; contentType: string };
      dispatch({
        type: "ADD_UPLOADED_FILE",
        file: { id: data.fileId, name: data.originalName, url: data.url, size: data.size, contentType: data.contentType },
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

  async function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = chatInputRef.current;
    if (!input?.value.trim() || state.isChatPending) return;

    const userMessage: ChatMessage = { role: "user", content: input.value.trim() };
    dispatch({ type: "ADD_CHAT_MESSAGE", message: userMessage });
    dispatch({ type: "SET_IS_CHAT_PENDING", isChatPending: true });
    dispatch({ type: "SET_CHAT_ERROR", error: null });
    input.value = "";

    const activeVariation = state.designVariations.find(v => v.id === state.activeVariationId);
    const currentMessages = [...state.chatMessages, userMessage];

    try {
      const response = await fetch("/api/design/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: currentMessages,
          context: {
            brief: state.brief,
            enhancedBrief: state.enhancedBrief || undefined,
            currentSpec: activeVariation?.layoutSpec || state.spec,
            designRationale: activeVariation?.designRationale || state.designRationale || undefined,
            iteration: state.designVariations.length + 1,
            productType: state.productType,
          },
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Chat failed" })) as { error?: string };
        throw new Error(err.error || "Chat failed");
      }

      const data = await response.json() as {
        success: boolean;
        message: string;
        specChanges?: Partial<LayoutSpec>;
        newAssetSlots?: LayoutSpec["assetSlots"];
        newTextBlocks?: LayoutSpec["textBlocks"];
        newStyleDirection?: string;
        suggestedAction?: string;
      };

      dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: data.message } });

      // Apply changes if any
      const hasSpecChanges = Boolean(
        data.newTextBlocks ||
        data.newAssetSlots ||
        data.newStyleDirection ||
        (data.specChanges && Object.keys(data.specChanges).length > 0)
      );
      if (hasSpecChanges) {
        const baseSpec = activeVariation?.layoutSpec || state.spec;
        const updatedSpec: LayoutSpec = {
          ...baseSpec,
          ...(data.specChanges ?? {}),
          productType: baseSpec.productType,
          ...(data.newTextBlocks ? { textBlocks: data.newTextBlocks } : {}),
          ...(data.newAssetSlots ? { assetSlots: data.newAssetSlots } : {}),
          ...(data.newStyleDirection ? { styleDirection: data.newStyleDirection } : {}),
        };
        dispatch({ type: "SET_SPEC", spec: updatedSpec });

        // Create a new variation for the change
        const newVariation: DesignVariation = {
          id: crypto.randomUUID?.() || `var-${Date.now()}`,
          layoutSpec: updatedSpec,
          designRationale: data.message,
          iteration: state.designVariations.length + 1,
        };
        dispatch({ type: "ADD_DESIGN_VARIATION", variation: newVariation });
        dispatch({ type: "SET_ACTIVE_VARIATION", variationId: newVariation.id });
        if (state.currentDesignId) {
          void handleSaveDesignSilent(updatedSpec, data.message, state.currentDesignId);
        }
      }

      if (data.suggestedAction === "regenerate" && !hasSpecChanges && state.enhancedBrief) {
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
    dispatch({ type: "SET_ERROR", error: undefined });
    dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: undefined });
    dispatch({ type: "SET_CHECKOUT_PENDING", checkoutPending: mode });
    try {
      writeCheckoutDraft({
        accountEmail,
        savedAt: Date.now(),
        brief: state.brief,
        enhancedBrief: state.enhancedBrief,
        spec: state.spec,
        designRationale: state.designRationale,
        currentDesignId: state.currentDesignId,
        chatMessages: state.chatMessages,
        designVariations: state.designVariations.map((v) => ({ ...v, proof: undefined })),
        activeVariationId: state.activeVariationId
      });
      if (state.enhancedBrief || state.currentDesignId || state.chatMessages.length > 0) {
        await handleSaveDesignSilent(state.spec, state.designRationale ?? undefined, state.currentDesignId);
      }
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email: accountEmail.toLowerCase(), analytics: getAnalyticsAttribution() }),
      });
      const payload = await response.json().catch(() => undefined) as { url?: string; error?: string; analytics?: { status?: string } } | undefined;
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
    dispatch({ type: "SET_ERROR", error: undefined });
    dispatch({ type: "SET_ACCESS_MESSAGE", accessMessage: undefined });
    dispatch({ type: "SET_ACCESS_PENDING", accessPending: true });
    try {
      const response = await fetch("/api/billing/access-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: accountEmail.toLowerCase() }),
      });
      const payload = await response.json().catch(() => undefined) as { matched?: boolean; error?: string; email?: { sent?: boolean } } | undefined;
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
        body: JSON.stringify({ sessionId: state.paidSession.id }),
      });
      const payload = await response.json().catch(() => undefined) as { url?: string; error?: string } | undefined;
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

  const activeVariation = state.designVariations.find(v => v.id === state.activeVariationId);
  const currentProof = activeVariation
    ? (JSON.stringify(activeVariation.layoutSpec) === JSON.stringify(state.spec) ? activeVariation.proof : undefined)
    : state.proof;
  const advancedLocked = state.mode === "advanced" && !state.paidSession;

  return (
    <main className="min-h-screen overflow-auto p-2 text-foreground xl:h-screen xl:overflow-hidden">
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1600px] flex-col overflow-hidden rounded-[8px] border border-border bg-surface shadow-[0_20px_70px_oklch(0.18_0.02_252_/_0.12)] xl:h-full">
        {/* Header */}
        <header className="flex min-h-14 shrink-0 flex-col gap-2 border-b border-border bg-surface px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
          <Link className="flex items-center gap-3" href="/">
            <div className="grid h-9 w-9 place-items-center rounded-[8px] bg-surface-ink text-white">
              <Box aria-hidden className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-surface-ink">Trim Proof</h1>
              <p className="text-xs font-medium text-muted">Print-ready PDF/X preflight studio</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted sm:gap-3">
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1">{PRODUCT_PROFILES[state.productType].label}</span>
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1">Vector Text</span>
            <span className="rounded-[6px] border border-border bg-surface px-2.5 py-1">{state.spec.pdfxLevel}</span>
            <Link className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink" href="/tools">
              Print guides
            </Link>
            <Link className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink" href="/privacy">
              Privacy
            </Link>
            <Link className="rounded-[6px] border border-border bg-surface px-2.5 py-1 transition hover:text-surface-ink" href="/terms">
              Terms
            </Link>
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
          </div>
        </header>

        {/* Error banner */}
        {state.error ? (
          <div className="shrink-0 border-b border-danger/30 bg-danger/10 px-4 py-2 text-sm font-semibold text-danger flex items-center justify-between">
            <span>{state.error}</span>
            <button
              aria-label="Dismiss error"
              className="rounded-[4px] p-1 text-danger hover:bg-danger/15"
              onClick={() => dispatch({ type: "SET_ERROR", error: undefined })}
              type="button"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {state.sessionPending ? (
          <div className="shrink-0 border-b border-brand/20 bg-brand-soft px-4 py-2 text-sm font-semibold text-brand">Verifying checkout session...</div>
        ) : null}

        {/* Main content */}
        <div className="flex min-h-0 flex-1 flex-col overflow-visible xl:flex-row xl:overflow-hidden">
          {/* LEFT PANEL: Brief Studio + Uploads + Specs */}
          <aside aria-label="Brief, uploads, and print specifications" className="flex w-full shrink-0 flex-col overflow-hidden bg-surface-strong/75 xl:w-[340px]">
            {/* Tabs */}
            <div className="flex shrink-0 border-b border-border">
              {([
                ["brief", "Brief", Sparkles],
                ["uploads", "Uploads", ImagePlus],
                ["specs", "Specs", Layers3],
              ] as const).map(([tab, label, Icon]) => (
                <button
                  key={tab}
                  aria-pressed={state.leftPanelTab === tab}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition ${
                    state.leftPanelTab === tab
                      ? "border-b-2 border-accent bg-surface text-accent"
                      : "text-muted hover:text-surface-ink"
                  }`}
                  onClick={() => dispatch({ type: "SET_LEFT_PANEL_TAB", tab })}
                  type="button"
                >
                  <Icon aria-hidden className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="min-h-0 flex-1 overflow-auto">
              {state.leftPanelTab === "brief" && (
                <div className="space-y-3 p-3">
                  {/* Brief textarea */}
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-design-brief">
                      Design Brief
                    </label>
                    <textarea
                      id="workspace-design-brief"
                      value={state.brief}
                      onChange={(e) => dispatch({ type: "SET_BRIEF", brief: e.target.value })}
                      className="mt-1 h-[clamp(5rem,14vh,7rem)] w-full resize-none rounded-[8px] border border-border bg-surface p-3 text-sm leading-5 text-surface-ink shadow-sm focus:border-accent focus:outline-none"
                      placeholder="Describe what you want to create... e.g., A modern business card for a coffee roastery with earthy tones and a minimalist logo"
                    />
                  </div>

                  {/* Enhance button */}
                  <button
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-accent px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    disabled={state.isEnhancing || state.brief.trim().length < 3}
                    onClick={handleEnhanceBrief}
                    type="button"
                  >
                    {state.isEnhancing ? (
                      <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                    ) : (
                      <Wand2 aria-hidden className="h-4 w-4" />
                    )}
                    {state.isEnhancing ? "Enhancing..." : "Enhance with AI"}
                  </button>

                  {state.enhanceError ? (
                    <div className="rounded-[8px] border border-danger/30 bg-danger/5 p-3 text-xs text-danger">{state.enhanceError}</div>
                  ) : null}

                  {/* Enhanced brief results */}
                  {state.enhancedBrief ? (
                    <div className="space-y-3 rounded-[8px] border border-accent/30 bg-surface p-3">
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
                          <div className="mt-1 flex gap-1.5">
                            {[
                              state.enhancedBrief.colorPalette.primary,
                              state.enhancedBrief.colorPalette.secondary,
                              state.enhancedBrief.colorPalette.accent,
                              state.enhancedBrief.colorPalette.background,
                            ].map((c, i) => (
                              <div key={i} className="h-5 w-5 rounded-[4px] border border-border" style={{ backgroundColor: c }} title={c} />
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Headline:</span>{" "}
                          <span className="text-surface-ink">{state.enhancedBrief.suggestedContent.headline}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Design notes:</span>
                          <ul className="mt-1 list-inside list-disc space-y-0.5 text-surface-ink">
                            {state.enhancedBrief.designNotes.map((n, i) => (
                              <li key={i}>{n}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Generate design button */}
                  {state.enhancedBrief ? (
                    <button
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                      disabled={state.isGenerating}
                      onClick={handleGenerateDesign}
                      type="button"
                    >
                      {state.isGenerating ? (
                        <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play aria-hidden className="h-4 w-4" />
                      )}
                      {state.isGenerating ? "Generating..." : "Generate Design"}
                    </button>
                  ) : null}
                </div>
              )}

              {state.leftPanelTab === "uploads" && (
                <div className="space-y-3 p-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-semibold text-surface-ink">Reference Images</h2>
                    <span className="text-xs text-muted">{state.uploadedFiles.length} files</span>
                  </div>
                  <p className="text-xs text-muted">Upload logos, brand assets, or inspiration images. The AI will use these to inform the design.</p>

                  {/* Upload button */}
                  <button
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border-2 border-dashed border-border bg-surface px-4 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent"
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                  >
                    <Upload aria-hidden className="h-4 w-4" />
                    Upload Image
                  </button>
                  <input
                    aria-label="Upload reference image"
                    ref={fileInputRef}
                    className="hidden"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(file);
                      e.target.value = "";
                    }}
                  />

                  {/* Uploaded files list */}
                  {state.uploadedFiles.length > 0 ? (
                    <div className="space-y-2">
                      {state.uploadedFiles.map((file) => (
                        <div key={file.id} className="flex items-center gap-2 rounded-[8px] border border-border bg-surface p-2">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[6px] bg-surface-strong">
                            <Image
                              src={file.url}
                              alt={file.name}
                              width={40}
                              height={40}
                              className="h-full w-full object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold text-surface-ink">{file.name}</div>
                            <div className="text-[10px] text-muted">{(file.size / 1024).toFixed(0)} KB</div>
                          </div>
                          <button
                            aria-label={`Delete ${file.name}`}
                            className="shrink-0 rounded-[4px] p-1 text-muted hover:bg-danger/10 hover:text-danger"
                            onClick={() => handleDeleteUpload(file.id)}
                            type="button"
                          >
                            <Trash2 aria-hidden className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[8px] border border-border bg-surface p-6 text-center">
                      <ImagePlus aria-hidden className="mx-auto h-8 w-8 text-muted/40" />
                      <p className="mt-2 text-xs text-muted">No images uploaded yet</p>
                    </div>
                  )}
                </div>
              )}

              {state.leftPanelTab === "specs" && (
                <div className="space-y-3 p-3">
                  {/* Product type */}
                  <div>
                    <div id="workspace-product-heading" className="text-xs font-semibold uppercase text-muted">
                      Product
                    </div>
                    <div aria-labelledby="workspace-product-heading" className="mt-2 grid grid-cols-2 gap-2" role="group">
                      {(Object.keys(PRODUCT_PROFILES) as ProductType[]).map((product) => (
                        <button
                          key={product}
                          aria-pressed={state.productType === product}
                          className={`rounded-[8px] border px-3 py-1.5 text-left text-xs font-semibold ${
                            state.productType === product ? "border-brand bg-brand-soft text-brand" : "border-border bg-surface text-muted"
                          }`}
                          onClick={() => dispatch({ type: "SET_PRODUCT_TYPE", productType: product })}
                          type="button"
                        >
                          {PRODUCT_PROFILES[product].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Proof mode */}
                  <div>
                    <div id="workspace-proof-mode-heading" className="text-xs font-semibold uppercase text-muted">
                      Proof mode
                    </div>
                    <div aria-labelledby="workspace-proof-mode-heading" className="mt-2 grid grid-cols-2 gap-2" role="group">
                      {(["dummy", "advanced"] as const).map((mode) => (
                        <button
                          key={mode}
                          aria-pressed={state.mode === mode}
                          className={`rounded-[8px] border px-3 py-1.5 text-left text-xs font-semibold ${
                            state.mode === mode ? "border-accent bg-surface text-accent" : "border-border bg-surface text-muted"
                          }`}
                          onClick={() => dispatch({ type: "SET_MODE", mode })}
                          type="button"
                        >
                          {mode === "dummy" ? "Dummy proof" : "Advanced"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Advanced settings */}
                  {state.mode === "advanced" ? (
                    <div className="rounded-[8px] border border-brand/30 bg-brand-soft/60 p-3 space-y-2">
                      <h2 className="font-display text-sm font-semibold text-brand">Advanced export</h2>
                      <div>
                        <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-pdfx-target">
                          PDF/X target
                        </label>
                        <select
                          id="workspace-pdfx-target"
                          className="mt-1 h-8 w-full rounded-[8px] border border-border bg-surface px-2 text-xs font-semibold text-surface-ink"
                          value={state.pdfxLevel}
                          onChange={(e) => dispatch({ type: "SET_PDFX_LEVEL", pdfxLevel: e.target.value as PdfxLevel })}
                        >
                          <option value="PDF/X-1a:2001">PDF/X-1a:2001</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-output-profile">
                          Output profile
                        </label>
                        <select
                          id="workspace-output-profile"
                          className="mt-1 h-8 w-full rounded-[8px] border border-border bg-surface px-2 text-xs font-semibold text-surface-ink"
                          value={state.printProfile}
                          onChange={(e) => dispatch({ type: "SET_PRINT_PROFILE", printProfile: e.target.value as PrintProfileId })}
                        >
                          {(Object.keys(PRINT_PROFILES) as PrintProfileId[]).map((profile) => (
                            <option key={profile} value={profile}>{PRINT_PROFILES[profile].label}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        aria-pressed={state.cropMarks}
                        className={`flex h-8 w-full items-center justify-between rounded-[8px] border px-3 text-xs font-semibold ${
                          state.cropMarks ? "border-success bg-surface text-success" : "border-border bg-surface text-muted"
                        }`}
                        onClick={() => dispatch({ type: "SET_CROP_MARKS", cropMarks: !state.cropMarks })}
                        type="button"
                      >
                        <span>Crop marks</span>
                        <span>{state.cropMarks ? "On" : "Off"}</span>
                      </button>
                    </div>
                  ) : null}

                  {/* Current layout summary */}
                  <div className="rounded-[8px] border border-border bg-surface p-2.5">
                    <h2 className="mb-2 font-display text-sm font-semibold text-surface-ink">Layout Spec</h2>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted">Text blocks</span>
                        <span className="font-semibold text-surface-ink">{state.spec.textBlocks.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Asset slots</span>
                        <span className="font-semibold text-surface-ink">{state.spec.assetSlots.length}</span>
                      </div>
                      {state.designRationale ? (
                        <div className="mt-2 border-t border-border pt-2">
                          <span className="text-muted">Rationale:</span>
                          <p className="mt-1 text-surface-ink leading-relaxed">{state.designRationale}</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* CENTER: Design Preview */}
          <PrintPreview
            previewUrl={currentProof?.previewUrl}
            demoArtWatermarked={currentProof?.demoArtWatermarked}
            spec={state.spec}
          />

          {/* RIGHT PANEL: AI Chat + Export */}
          <aside aria-label="Design chat, preflight export, and billing" className="flex w-full shrink-0 flex-col overflow-hidden bg-surface-strong/75 xl:w-[380px]">
            {/* Design Variations */}
            {state.designVariations.length > 0 ? (
              <div className="shrink-0 border-b border-border p-3">
                <h2 className="mb-2 flex items-center gap-2 font-display text-sm font-semibold text-surface-ink">
                  <Palette aria-hidden className="h-4 w-4 text-accent" />
                  Designs ({state.designVariations.length})
                </h2>
                <div className="flex gap-2 overflow-x-auto">
                  {state.designVariations.map((v) => (
                    <button
                      key={v.id}
                      className={`shrink-0 rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition ${
                        state.activeVariationId === v.id
                          ? "border-accent bg-surface text-accent"
                          : "border-border bg-surface text-muted hover:text-surface-ink"
                      }`}
                      onClick={() => {
                        dispatch({ type: "SET_ACTIVE_VARIATION", variationId: v.id });
                        dispatch({ type: "SET_SPEC", spec: v.layoutSpec });
                        dispatch({ type: "SET_DESIGN_RATIONALE", rationale: v.designRationale });
                        if (v.proof) dispatch({ type: "SET_PROOF", proof: v.proof });
                      }}
                      type="button"
                    >
                      v{v.iteration}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* AI Chat Panel */}
            <div className="flex min-h-0 flex-1 flex-col border-b border-border">
              <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5">
                <MessageSquare aria-hidden className="h-4 w-4 text-accent" />
                <h2 className="font-display text-sm font-semibold text-surface-ink">Design Chat</h2>
                <span className="text-[10px] text-muted">Ask AI to tweak your design</span>
              </div>

              {/* Chat messages */}
              <div className="min-h-0 flex-1 overflow-auto p-3 space-y-2">
                {state.chatMessages.length === 0 ? (
                  <div className="rounded-[8px] border border-border bg-surface p-4 text-center">
                    <MessageSquare aria-hidden className="mx-auto h-6 w-6 text-muted/40" />
                    <p className="mt-2 text-xs text-muted">
                      Chat with the AI designer to refine your layout.
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      Try: &quot;Make the logo bigger&quot;, &quot;Change to a dark theme&quot;, &quot;Add more white space&quot;
                    </p>
                  </div>
                ) : (
                  state.chatMessages.map((msg, i) => {
                    const bubbleClass =
                      msg.role === "user"
                        ? "ml-8 bg-surface border border-accent/30 text-surface-ink"
                        : "mr-8 bg-surface border border-border text-surface-ink";
                    return (
                    <div
                      key={i}
                      className={`rounded-[8px] p-2.5 text-xs leading-relaxed ${bubbleClass}`}
                    >
                      <div className="mb-1 font-semibold text-muted">
                        {msg.role === "user" ? "You" : "AI Designer"}
                      </div>
                      {msg.content}
                    </div>
                    );
                  })
                )}
                {state.isChatPending ? (
                  <div className="mr-8 rounded-[8px] bg-surface border border-border p-2.5 text-xs text-muted">
                    <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" />
                    AI is thinking...
                  </div>
                ) : null}
                {state.chatError ? (
                  <div className="rounded-[8px] border border-danger/30 bg-danger/5 p-2.5 text-xs text-danger">{state.chatError}</div>
                ) : null}
              </div>

              {/* Chat input */}
              <form onSubmit={handleChatSubmit} className="shrink-0 border-t border-border p-3">
                <div className="flex gap-2">
                  <input
                    aria-label="Ask AI to refine your design"
                    id="workspace-chat-input"
                    ref={chatInputRef}
                    className="h-9 flex-1 rounded-[8px] border border-border bg-surface px-3 text-xs text-surface-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    placeholder='e.g. "Make the logo bigger and use warmer colors"'
                    disabled={state.isChatPending}
                  />
                  <button
                    aria-label="Send design chat message"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-accent text-white transition hover:opacity-90 disabled:opacity-60"
                    disabled={state.isChatPending}
                    type="submit"
                  >
                    {state.isChatPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Send aria-hidden className="h-4 w-4" />}
                  </button>
                </div>
              </form>
            </div>

            {/* Export / Billing */}
            <div className="shrink-0 p-3 space-y-2">
              {/* Generate proof */}
              <button
                className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                disabled={state.isPending}
                onClick={() => handleGenerateProof()}
                type="button"
              >
                {state.isPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Play aria-hidden className="h-4 w-4" />}
                {advancedLocked ? "Unlock export first" : currentProof ? "Regenerate proof" : "Generate press proof"}
              </button>

              {/* Download deliverables */}
              {currentProof?.downloadUrl ? (
                <a
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-4 text-sm font-semibold text-surface-ink hover:bg-surface-strong"
                  download
                  href={currentProof.downloadUrl}
                >
                  <Download aria-hidden className="h-4 w-4" />
                  Download PDF/X proof
                </a>
              ) : null}

              {currentProof?.sourceUrl || currentProof?.svgUrl ? (
                <div className="grid grid-cols-2 gap-2">
                  {currentProof.sourceUrl ? (
                    <a
                      className="flex h-9 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-2.5 text-xs font-semibold text-surface-ink hover:bg-surface-strong"
                      download
                      href={currentProof.sourceUrl}
                    >
                      <Download aria-hidden className="h-3.5 w-3.5" />
                      Download source PDF
                    </a>
                  ) : null}
                  {currentProof.svgUrl ? (
                    <a
                      className="flex h-9 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-2.5 text-xs font-semibold text-surface-ink hover:bg-surface-strong"
                      download
                      href={currentProof.svgUrl}
                    >
                      <Download aria-hidden className="h-3.5 w-3.5" />
                      Download SVG master
                    </a>
                  ) : null}
                </div>
              ) : null}

              {currentProof?.productionDownloadLocked ? (
                <div className="rounded-[8px] border border-brand/30 bg-brand-soft px-3 py-2 text-xs font-semibold leading-5 text-brand">
                  {currentProof.mode === "advanced"
                    ? "Production downloads are locked until all print checks pass. Your export allowance has been retained."
                    : "Demo art is watermarked. Buy an export credit or start Pro to download a clean PDF/X proof."}
                </div>
              ) : null}

              {currentProof?.report ? (
                <details className="rounded-[8px] border border-border bg-surface text-xs">
                  <summary className="cursor-pointer px-3 py-2 font-semibold text-surface-ink">
                    Preflight checks · <span className="capitalize">{currentProof.report.status.replaceAll("_", " ")}</span>
                  </summary>
                  <ul className="max-h-48 space-y-2 overflow-y-auto border-t border-border px-3 py-2">
                    {currentProof.report.checks.map((check) => (
                      <li key={check.id}>
                        <div className="flex items-start justify-between gap-2 font-semibold text-surface-ink">
                          <span>{check.label}</span>
                          <span className="shrink-0 capitalize">{check.status.replaceAll("_", " ")}</span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap break-words leading-5 text-muted">{check.evidence}</p>
                      </li>
                    ))}
                  </ul>
                  {currentProof.reportUrl ? (
                    <a className="block border-t border-border px-3 py-2 font-semibold text-brand underline" href={currentProof.reportUrl} download>
                      Download preflight report
                    </a>
                  ) : null}
                </details>
              ) : null}

              {/* Save Design */}
              <button
                className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border-2 border-accent/40 bg-surface px-4 text-sm font-semibold text-accent transition hover:bg-accent/5 disabled:opacity-50"
                disabled={state.isSaving}
                onClick={handleSaveDesign}
                type="button"
              >
                {state.isSaving ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Save aria-hidden className="h-4 w-4" />}
                {state.currentDesignId ? "Update saved design" : "Save design to account"}
              </button>
              {state.saveMessage ? (
                <div className="rounded-[6px] border border-accent/30 bg-surface px-2 py-1 text-[10px] font-semibold text-accent">{state.saveMessage}</div>
              ) : null}

              {/* My Designs */}
              {state.savedDesigns.length > 0 ? (
                <div className="rounded-[8px] border border-border bg-surface p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <FolderOpen aria-hidden className="h-4 w-4 text-muted" />
                    <h2 className="font-display text-sm font-semibold text-surface-ink">My Designs</h2>
                    <span className="text-[10px] text-muted">({state.savedDesigns.length})</span>
                  </div>
                  <div className="max-h-[180px] overflow-auto space-y-1">
                    {state.savedDesigns.map((design) => (
                      <div
                        key={design.id}
                        className={`flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs transition cursor-pointer ${
                          state.currentDesignId === design.id
                            ? "bg-surface-strong border border-accent/30"
                            : "hover:bg-surface-strong border border-transparent"
                        }`}
                      >
                        <button
                          className="flex-1 text-left min-w-0"
                          onClick={() => handleLoadDesign(design.id)}
                          type="button"
                        >
                          <div className="truncate font-semibold text-surface-ink">{design.name}</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-muted">{PRODUCT_PROFILES[design.productType as ProductType]?.label || design.productType}</span>
                            <Clock aria-hidden className="h-2.5 w-2.5 text-muted" />
                            <span className="text-[10px] text-muted">{new Date(design.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </button>
                        <button
                          aria-label={`Delete ${design.name}`}
                          className="shrink-0 rounded-[4px] p-1 text-muted hover:bg-danger/10 hover:text-danger"
                          onClick={(e) => { e.stopPropagation(); handleDeleteDesign(design.id); }}
                          title="Delete design"
                          type="button"
                        >
                          <Trash2 aria-hidden className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : state.isLoadingDesigns ? (
                <div className="rounded-[8px] border border-border bg-surface p-3 text-center text-xs text-muted">
                  <Loader2 aria-hidden className="mx-auto h-4 w-4 animate-spin mb-1" />
                  Loading designs...
                </div>
              ) : null}

              {/* Billing */}
              <div className="rounded-[8px] border border-border bg-surface p-2.5 space-y-2">
                <div className="flex items-center gap-2">
                  <WalletCards aria-hidden className="h-4 w-4 text-brand" />
                  <h2 className="font-display text-sm font-semibold text-surface-ink">Billing</h2>
                </div>
                <div className="text-xs font-semibold text-surface-ink">{accountEmail}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    className="h-8 rounded-[8px] border border-brand/30 bg-brand-soft text-xs font-semibold text-brand transition hover:bg-brand/10 disabled:opacity-50"
                    disabled={!!state.checkoutPending}
                    onClick={() => startCheckout("payment")}
                    type="button"
                  >
                    {state.checkoutPending === "payment" ? <Loader2 aria-hidden className="mx-auto h-3.5 w-3.5 animate-spin" /> : "Buy credit · $12"}
                  </button>
                  <button
                    className="h-8 rounded-[8px] border border-surface-ink/20 bg-surface-ink text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    disabled={!!state.checkoutPending}
                    onClick={() => startCheckout("subscription")}
                    type="button"
                  >
                    {state.checkoutPending === "subscription" ? <Loader2 aria-hidden className="mx-auto h-3.5 w-3.5 animate-spin" /> : "Start Pro · $49/mo"}
                  </button>
                </div>
                <button
                  className="h-8 w-full rounded-[8px] border border-border bg-surface text-xs font-semibold text-muted transition hover:text-surface-ink disabled:opacity-50"
                  disabled={state.accessPending}
                  onClick={sendAccessLink}
                  type="button"
                >
                  {state.accessPending ? <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" /> : <Mail aria-hidden className="mr-1.5 inline h-3 w-3" />}
                  Send access link
                </button>
                {state.accessMessage ? (
                  <div className="rounded-[6px] bg-brand-soft px-2 py-1.5 text-[10px] font-semibold text-brand">{state.accessMessage}</div>
                ) : null}
                {state.paidSession?.entitlement === "subscription" ? (
                  <button
                    className="h-8 w-full rounded-[8px] border border-border bg-surface text-xs font-semibold text-muted transition hover:text-surface-ink disabled:opacity-50"
                    disabled={state.portalPending}
                    onClick={manageSubscription}
                    type="button"
                  >
                    {state.portalPending ? <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" /> : <Settings aria-hidden className="mr-1.5 inline h-3 w-3" />}
                    Manage subscription
                  </button>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
