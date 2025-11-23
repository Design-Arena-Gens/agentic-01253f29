import { listTasks } from "@/lib/tasks";
import { TaskBoard } from "@/components/task-board";

export default async function Home() {
  const tasks = await listTasks(100);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <header className="space-y-4">
        <p className="text-sm font-semibold text-blue-600">
          Agentic Video Pilot
        </p>
        <h1 className="text-3xl font-black leading-tight text-zinc-900">
          تبدیل پیام تلگرام به ویدیو یوتیوب با Sora و ChatGPT
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-zinc-600">
          این داشبورد خط لوله‌ی کامل را مدیریت می‌کند: دریافت پیام از ربات
          تلگرام، تبدیل به سناریو توسط ChatGPT، ساخت ویدیو با Sora و انتشار
          خودکار در کانال یوتیوب. وضعیت هر تسک را اینجا دنبال کنید.
        </p>
      </header>
      <TaskBoard initialTasks={tasks} />
    </main>
  );
}
