import { NextResponse } from "next/server";
import { currentUserId } from "@/auth";
import { dbEnabled, deleteAssets } from "@/lib/db";

// DELETE removes every note image the signed-in person uploaded ("Clear all data" in Settings).
export async function DELETE() {
  if (!dbEnabled) return NextResponse.json({ error: "sync not configured" }, { status: 503 });
  const uid = await currentUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await deleteAssets(uid);
  return NextResponse.json({ ok: true });
}
