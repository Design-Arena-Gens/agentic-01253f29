import { NextResponse } from "next/server";
import { verifyTelegramSecret } from "@/lib/telegram";
import { processTelegramUpdate } from "@/lib/pipeline";
import type { TelegramUpdate } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!verifyTelegramSecret(request)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const update = (await request.json()) as TelegramUpdate;

  try {
    await processTelegramUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Pipeline error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
