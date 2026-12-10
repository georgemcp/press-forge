import { NextResponse } from "next/server";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { getRemainingFreeAiPreviews, listAccountVaultExports } from "@/lib/print/export-vault";

export const runtime = "nodejs";

export async function GET() {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to view your exported print files." }, { status: 401 });
  }

  const [exportsList, freeAiPreviewsRemaining] = await Promise.all([
    listAccountVaultExports(account.userId, 25),
    getRemainingFreeAiPreviews(account.userId)
  ]);

  return NextResponse.json({
    exports: exportsList,
    freeAiPreviewsRemaining
  });
}
