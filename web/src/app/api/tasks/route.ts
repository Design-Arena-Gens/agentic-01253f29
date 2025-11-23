import { NextResponse } from "next/server";
import { listTasks } from "@/lib/tasks";

export const runtime = "nodejs";

export async function GET() {
  const tasks = await listTasks(100);
  return NextResponse.json({ tasks });
}
