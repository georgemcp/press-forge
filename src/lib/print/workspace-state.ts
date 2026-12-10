import { deriveBackPageForSpec, deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
import { makeWorkspaceReducer } from "./workspace-reducer-core";

export * from "./workspace-reducer-core";

export const workspaceReducer = makeWorkspaceReducer(() => ({
  deriveLayoutSpecFromBrief,
  deriveBackPageForSpec
}));
