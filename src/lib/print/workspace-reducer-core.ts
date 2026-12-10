import type { BriefEnhancementResult } from "@/lib/ai/brief-enhancer";
import type { BriefLayoutInput } from "@/lib/print/brief-layout";
import type { PrintProfileId, ProductType } from "@/lib/print/constants";
import type { ExportVaultItem } from "@/lib/print/export-vault";
import type { BackPageSpec, LayoutSpec, TextBlock } from "@/lib/print/layout-helpers";
import type { PreflightReport } from "@/lib/print/preflight";

export type CheckoutMode = "payment" | "subscription";
export type WorkspaceMode = "dummy" | "advanced";
export type PdfxLevel = LayoutSpec["pdfxLevel"];
export type LeftPanelTab = "brief" | "canvas" | "uploads" | "fix_pdf" | "specs";
export type ActivePageSide = "front" | "back";

export interface ProofApiResponse {
  jobId?: string;
  vaultId?: string;
  usedFreeCopyReexport?: boolean;
  freeAiPreviewsRemaining?: number;
  mode: WorkspaceMode;
  report: PreflightReport;
  productionDownloadLocked?: boolean;
  demoArtWatermarked?: boolean;
  downloadUrl?: string;
  sourceUrl?: string;
  svgUrl?: string;
  reportUrl?: string;
  previewUrl?: string;
  backPreviewUrl?: string;
  assetUrls?: Array<{
    slotId: string;
    provider: "openai" | "gemini" | "recraft" | "deterministic";
    url: string;
    previewUrl?: string;
    effectiveDpi: number;
  }>;
  analytics?: {
    status: "sent" | "skipped" | "failed";
    configured: boolean;
    provider: "ga4_measurement_protocol";
    reason?: string;
  };
}

export interface UploadedFile {
  id: string;
  name: string;
  url: string;
  size: number;
  contentType: string;
  widthPx?: number;
  heightPx?: number;
  isVector?: boolean;
  createdAt?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface DesignVariation {
  id: string;
  layoutSpec: LayoutSpec;
  designRationale: string;
  iteration: number;
  proof?: ProofApiResponse;
}

export interface PaidSession {
  id: string;
  entitlement: "export_credit" | "subscription";
}

export interface SavedDesignSummary {
  id: string;
  name: string;
  clientName?: string;
  jobName?: string;
  productType: string;
  updatedAt: string;
}

export interface WorkspaceState {
  mode: WorkspaceMode;
  brief: string;
  enhancedBrief: BriefEnhancementResult | null;
  productType: ProductType;
  printProfile: PrintProfileId;
  pdfxLevel: PdfxLevel;
  cropMarks: boolean;
  spec: LayoutSpec;
  activeSide: ActivePageSide;
  selectedBlockId: string | null;
  proof: ProofApiResponse | undefined;
  error: string | undefined;
  authPromptReason: string | undefined;
  checkoutPending: CheckoutMode | undefined;
  accessPending: boolean;
  portalPending: boolean;
  accessMessage: string | undefined;
  paidSession: PaidSession | undefined;
  sessionPending: boolean;
  isPending: boolean;
  isEnhancing: boolean;
  isGenerating: boolean;
  uploadedFiles: UploadedFile[];
  designVariations: DesignVariation[];
  chatMessages: ChatMessage[];
  activeVariationId: string | null;
  designRationale: string | null;
  leftPanelTab: LeftPanelTab;
  enhanceError: string | null;
  chatError: string | null;
  isChatPending: boolean;
  savedDesigns: SavedDesignSummary[];
  currentDesignId: string | null;
  designName: string;
  clientName: string;
  jobName: string;
  isSaving: boolean;
  isLoadingDesigns: boolean;
  saveMessage: string | null;
  vaultExports: ExportVaultItem[];
  freeAiPreviewsRemaining: number;
  shareUrl: string | null;
}

export type WorkspaceAction =
  | { type: "SET_MODE"; mode: WorkspaceMode }
  | { type: "SET_BRIEF"; brief: string; derivedSpec?: LayoutSpec }
  | { type: "SET_ENHANCED_BRIEF"; enhancedBrief: BriefEnhancementResult }
  | { type: "SET_PRODUCT_TYPE"; productType: ProductType; derivedSpec?: LayoutSpec }
  | { type: "SET_PRINT_PROFILE"; printProfile: PrintProfileId }
  | { type: "SET_PDFX_LEVEL"; pdfxLevel: PdfxLevel }
  | { type: "SET_CROP_MARKS"; cropMarks: boolean }
  | { type: "SET_ACCENT_BAR"; accentBar: boolean }
  | { type: "TOGGLE_BACK_SIDE"; enabled: boolean; derivedBackPage?: BackPageSpec }
  | { type: "SET_ACTIVE_SIDE"; side: ActivePageSide }
  | { type: "SET_SELECTED_BLOCK"; blockId: string | null }
  | { type: "UPDATE_TEXT_BLOCK"; side: ActivePageSide; blockId: string; patch: Partial<TextBlock> }
  | { type: "SET_SPEC"; spec: LayoutSpec }
  | { type: "SET_PROOF"; proof: ProofApiResponse | undefined }
  | { type: "SET_ERROR"; error: string | undefined }
  | { type: "SET_AUTH_PROMPT"; reason: string | undefined }
  | { type: "SET_CHECKOUT_PENDING"; checkoutPending: CheckoutMode | undefined }
  | { type: "SET_ACCESS_PENDING"; accessPending: boolean }
  | { type: "SET_PORTAL_PENDING"; portalPending: boolean }
  | { type: "SET_ACCESS_MESSAGE"; accessMessage: string | undefined }
  | { type: "SET_PAID_SESSION"; paidSession: PaidSession | undefined }
  | { type: "SET_SESSION_PENDING"; sessionPending: boolean }
  | { type: "SET_IS_PENDING"; isPending: boolean }
  | { type: "SET_IS_ENHANCING"; isEnhancing: boolean }
  | { type: "SET_IS_GENERATING"; isGenerating: boolean }
  | { type: "ADD_UPLOADED_FILE"; file: UploadedFile }
  | { type: "REMOVE_UPLOADED_FILE"; fileId: string }
  | { type: "SET_UPLOADED_FILES"; files: UploadedFile[] }
  | { type: "ADD_DESIGN_VARIATION"; variation: DesignVariation }
  | { type: "SET_DESIGN_VARIATIONS"; variations: DesignVariation[] }
  | { type: "ADD_CHAT_MESSAGE"; message: ChatMessage }
  | { type: "SET_CHAT_MESSAGES"; messages: ChatMessage[] }
  | { type: "SET_ACTIVE_VARIATION"; variationId: string | null }
  | { type: "SET_DESIGN_RATIONALE"; rationale: string | null }
  | { type: "SET_LEFT_PANEL_TAB"; tab: LeftPanelTab }
  | { type: "SET_ENHANCE_ERROR"; error: string | null }
  | { type: "SET_CHAT_ERROR"; error: string | null }
  | { type: "SET_IS_CHAT_PENDING"; isChatPending: boolean }
  | { type: "UPDATE_VARIATION_PROOF"; variationId: string; proof: ProofApiResponse }
  | { type: "SET_SAVED_DESIGNS"; designs: SavedDesignSummary[] }
  | { type: "SET_CURRENT_DESIGN_ID"; id: string | null }
  | { type: "SET_DESIGN_METADATA"; designName?: string; clientName?: string; jobName?: string }
  | { type: "SET_IS_SAVING"; isSaving: boolean }
  | { type: "SET_IS_LOADING_DESIGNS"; isLoading: boolean }
  | { type: "SET_SAVE_MESSAGE"; message: string | null }
  | { type: "SET_VAULT_DATA"; exportsList: ExportVaultItem[]; freeAiPreviewsRemaining?: number }
  | { type: "SET_FREE_AI_PREVIEWS_REMAINING"; remaining: number }
  | { type: "SET_SHARE_URL"; url: string | null }
  | {
      type: "LOAD_SAVED_DESIGN";
      id: string;
      name?: string;
      clientName?: string;
      jobName?: string;
      spec: LayoutSpec;
      brief: string;
      enhancedBrief: BriefEnhancementResult | null;
      designRationale: string | null;
    }
  | {
      type: "RESTORE_CHECKOUT_DRAFT";
      spec: LayoutSpec;
      brief: string;
      enhancedBrief: BriefEnhancementResult | null;
      designRationale: string | null;
      currentDesignId: string | null;
      chatMessages: ChatMessage[];
      designVariations: DesignVariation[];
      activeVariationId: string | null;
    };

export interface BriefLayoutHelpers {
  deriveLayoutSpecFromBrief?: (input: BriefLayoutInput) => LayoutSpec;
  deriveBackPageForSpec?: (
    spec: Pick<LayoutSpec, "productType" | "palette" | "textBlocks">,
    brandOverride?: string,
    contactOverride?: string
  ) => BackPageSpec;
}

export function makeWorkspaceReducer(getHelpers: () => BriefLayoutHelpers) {
  return function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
    const helpers = getHelpers();
    switch (action.type) {
      case "SET_MODE":
        return { ...state, mode: action.mode };
      case "SET_BRIEF": {
        const syncStarterSpec = !state.activeVariationId && !state.currentDesignId;
        const nextSpec =
          action.derivedSpec ??
          (syncStarterSpec && helpers.deriveLayoutSpecFromBrief
            ? helpers.deriveLayoutSpecFromBrief({
                brief: action.brief,
                productType: state.productType,
                printProfile: state.printProfile,
                pdfxLevel: state.pdfxLevel,
                cropMarks: state.cropMarks,
                accentBar: state.spec.accentBar,
                sides: state.spec.backPage ? 2 : 1
              })
            : state.spec);
        return {
          ...state,
          brief: action.brief,
          spec: nextSpec,
          ...(syncStarterSpec ? { proof: undefined } : {})
        };
      }
      case "SET_ENHANCED_BRIEF":
        return { ...state, enhancedBrief: action.enhancedBrief };
      case "SET_PRODUCT_TYPE": {
        if (state.productType === action.productType && state.spec.productType === action.productType) {
          return state;
        }
        const defaultTwoSided =
          action.productType === "brochure" || action.productType === "postcard" || action.productType === "eddm_flat";
        const nextSpec =
          action.derivedSpec ??
          (helpers.deriveLayoutSpecFromBrief
            ? helpers.deriveLayoutSpecFromBrief({
                brief: state.brief,
                productType: action.productType,
                printProfile: state.printProfile,
                pdfxLevel: state.pdfxLevel,
                cropMarks: state.cropMarks,
                accentBar: state.spec.accentBar,
                sides: state.spec.backPage || defaultTwoSided ? 2 : 1
              })
            : { ...state.spec, productType: action.productType });
        return {
          ...state,
          productType: action.productType,
          spec: nextSpec,
          activeSide: "front",
          selectedBlockId: null,
          activeVariationId: null,
          proof: undefined
        };
      }
      case "SET_PRINT_PROFILE":
        return {
          ...state,
          printProfile: action.printProfile,
          spec: { ...state.spec, printProfile: action.printProfile },
          proof: undefined
        };
      case "SET_PDFX_LEVEL":
        return {
          ...state,
          pdfxLevel: action.pdfxLevel,
          spec: { ...state.spec, pdfxLevel: action.pdfxLevel },
          proof: undefined
        };
      case "SET_CROP_MARKS":
        return {
          ...state,
          cropMarks: action.cropMarks,
          spec: { ...state.spec, cropMarks: action.cropMarks },
          proof: undefined
        };
      case "SET_ACCENT_BAR":
        return {
          ...state,
          spec: { ...state.spec, accentBar: action.accentBar },
          proof: undefined
        };
      case "TOGGLE_BACK_SIDE": {
        if (!action.enabled) {
          const rest = { ...state.spec };
          delete rest.backPage;
          return {
            ...state,
            spec: rest,
            activeSide: "front",
            selectedBlockId: null,
            proof: undefined
          };
        }
        const nextBack =
          state.spec.backPage ??
          action.derivedBackPage ??
          helpers.deriveBackPageForSpec?.(state.spec);
        if (!nextBack) {
          return state;
        }
        return {
          ...state,
          spec: { ...state.spec, backPage: nextBack },
          activeSide: "back",
          selectedBlockId: nextBack.textBlocks[0]?.id ?? null,
          proof: undefined
        };
      }
      case "SET_ACTIVE_SIDE":
        return {
          ...state,
          activeSide: action.side,
          selectedBlockId: null
        };
      case "SET_SELECTED_BLOCK":
        return {
          ...state,
          selectedBlockId: action.blockId,
          ...(action.blockId ? { leftPanelTab: "canvas" as const } : {})
        };
      case "UPDATE_TEXT_BLOCK": {
        if (action.side === "back" && state.spec.backPage) {
          return {
            ...state,
            spec: {
              ...state.spec,
              backPage: {
                ...state.spec.backPage,
                textBlocks: state.spec.backPage.textBlocks.map((b) =>
                  b.id === action.blockId ? { ...b, ...action.patch } : b
                )
              }
            },
            proof: undefined
          };
        }
        return {
          ...state,
          spec: {
            ...state.spec,
            textBlocks: state.spec.textBlocks.map((b) =>
              b.id === action.blockId ? { ...b, ...action.patch } : b
            )
          },
          proof: undefined
        };
      }
      case "SET_SPEC":
        return {
          ...state,
          spec: action.spec,
          productType: action.spec.productType,
          printProfile: action.spec.printProfile,
          pdfxLevel: action.spec.pdfxLevel,
          cropMarks: action.spec.cropMarks,
          ...(action.spec.backPage ? {} : { activeSide: "front" }),
          proof: undefined
        };
      case "LOAD_SAVED_DESIGN":
        return {
          ...state,
          currentDesignId: action.id,
          designName: action.name ?? "",
          clientName: action.clientName ?? "",
          jobName: action.jobName ?? "",
          activeVariationId: null,
          activeSide: "front",
          selectedBlockId: null,
          spec: action.spec,
          productType: action.spec.productType,
          printProfile: action.spec.printProfile,
          pdfxLevel: action.spec.pdfxLevel,
          cropMarks: action.spec.cropMarks,
          brief: action.brief,
          enhancedBrief: action.enhancedBrief,
          designRationale: action.designRationale,
          proof: undefined,
          saveMessage: "Design loaded."
        };
      case "RESTORE_CHECKOUT_DRAFT":
        return {
          ...state,
          currentDesignId: action.currentDesignId,
          activeVariationId: action.activeVariationId,
          designVariations: action.designVariations,
          chatMessages: action.chatMessages,
          activeSide: "front",
          selectedBlockId: null,
          spec: action.spec,
          productType: action.spec.productType,
          printProfile: action.spec.printProfile,
          pdfxLevel: action.spec.pdfxLevel,
          cropMarks: action.spec.cropMarks,
          brief: action.brief,
          enhancedBrief: action.enhancedBrief,
          designRationale: action.designRationale,
          proof: undefined
        };
      case "SET_PROOF":
        return {
          ...state,
          proof: action.proof,
          ...(typeof action.proof?.freeAiPreviewsRemaining === "number"
            ? { freeAiPreviewsRemaining: action.proof.freeAiPreviewsRemaining }
            : {})
        };
      case "SET_ERROR":
        return { ...state, error: action.error };
      case "SET_AUTH_PROMPT":
        return { ...state, authPromptReason: action.reason };
      case "SET_CHECKOUT_PENDING":
        return { ...state, checkoutPending: action.checkoutPending };
      case "SET_ACCESS_PENDING":
        return { ...state, accessPending: action.accessPending };
      case "SET_PORTAL_PENDING":
        return { ...state, portalPending: action.portalPending };
      case "SET_ACCESS_MESSAGE":
        return { ...state, accessMessage: action.accessMessage };
      case "SET_PAID_SESSION":
        return { ...state, paidSession: action.paidSession };
      case "SET_SESSION_PENDING":
        return { ...state, sessionPending: action.sessionPending };
      case "SET_IS_PENDING":
        return { ...state, isPending: action.isPending };
      case "SET_IS_ENHANCING":
        return { ...state, isEnhancing: action.isEnhancing };
      case "SET_IS_GENERATING":
        return { ...state, isGenerating: action.isGenerating };
      case "ADD_UPLOADED_FILE":
        return { ...state, uploadedFiles: [...state.uploadedFiles, action.file] };
      case "REMOVE_UPLOADED_FILE":
        return { ...state, uploadedFiles: state.uploadedFiles.filter((f) => f.id !== action.fileId) };
      case "SET_UPLOADED_FILES":
        return { ...state, uploadedFiles: action.files };
      case "ADD_DESIGN_VARIATION":
        return { ...state, designVariations: [...state.designVariations, action.variation] };
      case "SET_DESIGN_VARIATIONS":
        return { ...state, designVariations: action.variations };
      case "ADD_CHAT_MESSAGE":
        return { ...state, chatMessages: [...state.chatMessages, action.message] };
      case "SET_CHAT_MESSAGES":
        return { ...state, chatMessages: action.messages };
      case "SET_ACTIVE_VARIATION":
        return { ...state, activeVariationId: action.variationId };
      case "SET_DESIGN_RATIONALE":
        return { ...state, designRationale: action.rationale };
      case "SET_LEFT_PANEL_TAB":
        return { ...state, leftPanelTab: action.tab };
      case "SET_ENHANCE_ERROR":
        return { ...state, enhanceError: action.error };
      case "SET_CHAT_ERROR":
        return { ...state, chatError: action.error };
      case "SET_IS_CHAT_PENDING":
        return { ...state, isChatPending: action.isChatPending };
      case "UPDATE_VARIATION_PROOF":
        return {
          ...state,
          designVariations: state.designVariations.map((v) =>
            v.id === action.variationId ? { ...v, proof: action.proof } : v
          ),
          proof: action.proof
        };
      case "SET_SAVED_DESIGNS":
        return { ...state, savedDesigns: action.designs };
      case "SET_CURRENT_DESIGN_ID":
        return { ...state, currentDesignId: action.id };
      case "SET_DESIGN_METADATA":
        return {
          ...state,
          ...(action.designName !== undefined ? { designName: action.designName } : {}),
          ...(action.clientName !== undefined ? { clientName: action.clientName } : {}),
          ...(action.jobName !== undefined ? { jobName: action.jobName } : {})
        };
      case "SET_IS_SAVING":
        return { ...state, isSaving: action.isSaving };
      case "SET_IS_LOADING_DESIGNS":
        return { ...state, isLoadingDesigns: action.isLoading };
      case "SET_SAVE_MESSAGE":
        return { ...state, saveMessage: action.message };
      case "SET_VAULT_DATA":
        return {
          ...state,
          vaultExports: action.exportsList,
          ...(typeof action.freeAiPreviewsRemaining === "number"
            ? { freeAiPreviewsRemaining: action.freeAiPreviewsRemaining }
            : {})
        };
      case "SET_FREE_AI_PREVIEWS_REMAINING":
        return { ...state, freeAiPreviewsRemaining: action.remaining };
      case "SET_SHARE_URL":
        return { ...state, shareUrl: action.url };
      default:
        return state;
    }
  };
}
