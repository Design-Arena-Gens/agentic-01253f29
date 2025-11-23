"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import type { PipelineStatus, PipelineTask, ScriptSegment } from "@/lib/types";

interface TaskBoardProps {
  initialTasks: PipelineTask[];
}

interface StatusConfig {
  label: string;
  className: string;
}

const STATUS_CONFIG: Record<PipelineStatus, StatusConfig> = {
  pending: {
    label: "در انتظار",
    className: "bg-zinc-200 text-zinc-900",
  },
  processing: {
    label: "در حال پردازش",
    className: "bg-blue-200 text-blue-900",
  },
  scenario_completed: {
    label: "سناریو آماده شد",
    className: "bg-amber-200 text-amber-900",
  },
  video_rendering: {
    label: "در حال رندر",
    className: "bg-purple-200 text-purple-900",
  },
  video_ready: {
    label: "ویدیو آماده",
    className: "bg-emerald-200 text-emerald-900",
  },
  uploading: {
    label: "در حال آپلود",
    className: "bg-sky-200 text-sky-900",
  },
  completed: {
    label: "منتشر شد",
    className: "bg-green-200 text-green-900",
  },
  failed: {
    label: "ناموفق",
    className: "bg-rose-200 text-rose-900",
  },
};

function StatusBadge({ status }: { status: PipelineStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function ScriptBeat({ beat }: { beat: ScriptSegment }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white/80 p-3">
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>شات {beat.id}</span>
        <span>{beat.durationSeconds} ثانیه</span>
      </div>
      <div className="mt-2 text-sm font-semibold text-zinc-800">
        {beat.speaker}
      </div>
      <div className="mt-1 text-sm leading-relaxed text-zinc-600">
        {beat.dialogue}
      </div>
      <div className="mt-2 text-xs text-zinc-500">
        <span className="font-medium text-zinc-700">تصویر:</span>{" "}
        {beat.visuals}
      </div>
    </div>
  );
}

function formatDate(date: string | undefined) {
  if (!date) return "-";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(d);
}

export function TaskBoard({ initialTasks }: TaskBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("fa");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshTasks = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      const data = await res.json();
      if (data.tasks) {
        setTasks(data.tasks);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const handleRetry = useCallback(
    async (taskId: string) => {
      startTransition(async () => {
        setError(null);
        try {
          const res = await fetch(`/api/tasks/${taskId}/retry`, {
            method: "POST",
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "خطا در اجرای دوباره");
          }
          setTasks((prev) =>
            prev.map((task) => (task.id === taskId ? data.task : task))
          );
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "خطای ناشناخته رخ داده است"
          );
        } finally {
          refreshTasks();
        }
      });
    },
    [refreshTasks]
  );

  const handleManualSubmit = useCallback(() => {
    if (prompt.trim().length < 5) {
      setError("ورودی باید حداقل ۵ کاراکتر باشد.");
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const res = await fetch("/api/pipeline/manual", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: prompt, language }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "خطا در اجرای سناریو");
        }
        setTasks((prev) => [data.task, ...prev]);
        setPrompt("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "خطای ناشناخته رخ داده است"
        );
      } finally {
        refreshTasks();
      }
    });
  }, [prompt, language, refreshTasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const byStatus = tasks.reduce<Record<PipelineStatus, number>>(
      (acc, task) => {
        acc[task.status] = (acc[task.status] ?? 0) + 1;
        return acc;
      },
      {
        pending: 0,
        processing: 0,
        scenario_completed: 0,
        video_rendering: 0,
        video_ready: 0,
        uploading: 0,
        completed: 0,
        failed: 0,
      }
    );
    return { total, byStatus };
  }, [tasks]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-white/80 shadow-sm ring-1 ring-zinc-100 backdrop-blur px-6 py-8">
        <h2 className="text-xl font-bold text-zinc-900">
          ساخت دستی سناریو و ویدیو
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          برای تست خط لوله، یک متن ابتدایی وارد کنید تا سناریو، ویدیو و آپلود
          یوتیوب به‌صورت کامل انجام شود.
        </p>
        <div className="mt-6 grid gap-4">
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="برای مثال: یک سناریو درباره رباتی بنویس که عاشق یادگیری زبان فارسی شده است..."
            className="min-h-[140px] w-full rounded-2xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm leading-6 text-zinc-800 shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-sm text-zinc-600">زبان خروجی</label>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                <option value="fa">فارسی</option>
                <option value="en">انگلیسی</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={refreshTasks}
                disabled={isRefreshing}
                className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm text-zinc-600 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-wait disabled:opacity-60"
              >
                {isRefreshing ? "در حال بروزرسانی..." : "بروزرسانی لیست"}
              </button>
              <button
                type="button"
                onClick={handleManualSubmit}
                disabled={isPending}
                className="rounded-2xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75"
              >
                {isPending ? "در حال ساخت..." : "اجرای کامل خط لوله"}
              </button>
            </div>
          </div>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-zinc-100 bg-white/90 p-4 shadow-sm">
          <p className="text-sm text-zinc-500">کل تسک‌ها</p>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {stats.total}
          </p>
        </div>
        {(
          Object.entries(STATUS_CONFIG) as Array<
            [PipelineStatus, StatusConfig]
          >
        ).map(([status, config]) => (
          <div
            key={status}
            className="rounded-3xl border border-zinc-100 bg-white/90 p-4 shadow-sm"
          >
            <p className="text-sm text-zinc-500">{config.label}</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">
              {stats.byStatus[status]}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            آخرین پیام‌ها و وضعیت پردازش
          </h2>
          <span className="text-sm text-zinc-500">
            بروزرسانی خودکار ندارد (از دکمه بروزرسانی استفاده کنید)
          </span>
        </div>
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/70 p-10 text-center text-sm text-zinc-500">
              هنوز تسکی پردازش نشده است.
            </div>
          ) : (
            tasks.map((task) => (
              <article
                key={task.id}
                className="rounded-3xl border border-zinc-100 bg-white/90 p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-base font-semibold text-zinc-900">
                        {task.source === "telegram"
                          ? `پیام تلگرام #${task.telegramMessageId}`
                          : "اجرای دستی"}
                      </h3>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="mt-1 text-sm text-zinc-500">
                      {task.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span>ایجاد:</span>
                    <span>{formatDate(task.timeline.pending)}</span>
                    {task.timeline.completed && (
                      <>
                        <span className="mx-2 h-4 w-px bg-zinc-200" />
                        <span>اتمام:</span>
                        <span>{formatDate(task.timeline.completed)}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4">
                    <h4 className="text-sm font-semibold text-zinc-800">
                      ورودی
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {task.inputText}
                    </p>
                    {task.sender && (
                      <div className="mt-3 text-xs text-zinc-500">
                        فرستنده:{" "}
                        <span className="font-medium text-zinc-700">
                          {task.sender.username ||
                            `${task.sender.first_name ?? ""} ${
                              task.sender.last_name ?? ""
                            }`.trim()}
                        </span>
                      </div>
                    )}
                  </div>

                  {task.scenario && (
                    <div className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4">
                      <h4 className="text-sm font-semibold text-zinc-800">
                        خروجی سناریو
                      </h4>
                      <p className="mt-1 text-xs text-blue-600">
                        {task.scenario.structured.title}
                      </p>
                      <p className="mt-2 text-sm text-zinc-600">
                        {task.scenario.structured.logline}
                      </p>
                      <div className="mt-3 grid gap-2">
                        {task.scenario.structured.script.map((beat) => (
                          <ScriptBeat key={beat.id} beat={beat} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {task.youtube && (
                    <div className="rounded-2xl border border-zinc-100 bg-white p-4">
                      <h4 className="text-sm font-semibold text-zinc-800">
                        انتشار یوتیوب
                      </h4>
                      <p className="mt-2 text-sm text-zinc-600">
                        {task.youtube.title}
                      </p>
                      <a
                        href={task.youtube.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        مشاهده در یوتیوب
                      </a>
                    </div>
                  )}

                  {task.status === "failed" && task.error && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
                      <h4 className="text-sm font-semibold">پیام خطا</h4>
                      <p className="mt-2 text-sm leading-6">{task.error}</p>
                      <button
                        type="button"
                        onClick={() => handleRetry(task.id)}
                        className="mt-3 inline-flex items-center rounded-xl border border-rose-400 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        تلاش مجدد
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  {Object.entries(task.timeline).map(([status, date]) => (
                    <span
                      key={status}
                      className="rounded-full bg-zinc-100 px-3 py-1"
                    >
                      {STATUS_CONFIG[status as PipelineStatus]?.label ?? status}{" "}
                      · {formatDate(date)}
                    </span>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
