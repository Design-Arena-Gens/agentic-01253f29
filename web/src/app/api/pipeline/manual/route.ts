import { NextResponse } from "next/server";
import { z } from "zod";
import { createManualTask } from "@/lib/tasks";
import { processTaskById } from "@/lib/pipeline";

export const runtime = "nodejs";

const schema = z.object({
  text: z.string().min(5),
  language: z.string().default("fa"),
});

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.message },
      { status: 400 }
    );
  }

  const task = await createManualTask(parsed.data.text, parsed.data.language);
  const result = await processTaskById(task);
  return NextResponse.json({ ok: true, task: result });
}
