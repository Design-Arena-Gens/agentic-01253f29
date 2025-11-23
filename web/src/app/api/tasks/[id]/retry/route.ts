import { NextRequest, NextResponse } from "next/server";
import { processTaskId } from "@/lib/pipeline";

export const runtime = "nodejs";

export async function POST(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const task = await processTaskId(id);
    return NextResponse.json({ ok: true, task });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to re-run pipeline";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
