# Agentic Telegram ➜ Sora ➜ YouTube Pipeline

این مخزن شامل یک داشبورد Next.js است که پیام‌های ورودی تلگرام را به سناریوی ویدیویی تبدیل می‌کند، با استفاده از Sora خروجی ویدیو تولید می‌شود و سپس ویدیو در کانال یوتیوب منتشر می‌شود. تمام مراحل داخل یک خط لوله از پیش‌ساخته انجام می‌شود و وضعیت هر تسک در داشبورد قابل مشاهده است.

## امکانات کلیدی

- دریافت خودکار پیام‌های ربات تلگرام و ذخیره در Redis
- تولید سناریو ساخت‌یافته با ChatGPT (OpenAI Responses API)
- ساخت ویدیو عمودی کوتاه با Sora (OpenAI Video)
- آپلود خصوصی و اتوماتیک ویدیو در یوتیوب به همراه تامبنیل سفارشی
- داشبورد واکنش‌گرا با امکان اجرای دستی خط لوله و مانیتور وضعیت هر تسک

## پیش‌نیازها

- Node.js 18.18 یا بالاتر
- دسترسی به Redis (پیشنهاد: Upstash Redis) و مقداردهی متغیر `REDIS_URL`
- دسترسی به OpenAI (کلید API و مدل Sora)
- اکانت گوگل با مجوز مدیریت یوتیوب و دریافت Client ID/Secret + Refresh Token
- ربات تلگرام فعال با Token و Secret مخصوص Webhook

## راه‌اندازی محلی

```bash
cd web
npm install
cp .env.local.example .env.local
# مقادیر env را تکمیل کنید
npm run dev
```

سپس به آدرس `http://localhost:3000` مراجعه کنید.

## متغیرهای محیطی

| متغیر | توضیح |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | توکن ربات تلگرام |
| `TELEGRAM_WEBHOOK_SECRET` | سکرت تطبیق هدر webhook تلگرام |
| `OPENAI_API_KEY` | کلید اصلی OpenAI |
| `OPENAI_ASSISTANT_ID` | اختیاری؛ مدل سفارشی برای سناریو |
| `SORA_MODEL` | نام مدل Sora (مثلاً `sora-1.0`) |
| `YOUTUBE_CLIENT_ID` | Client ID اپلیکیشن Google |
| `YOUTUBE_CLIENT_SECRET` | Client Secret اپلیکیشن Google |
| `YOUTUBE_REFRESH_TOKEN` | Refresh Token با دسترسی YouTube Data API |
| `YOUTUBE_CHANNEL_ID` | شناسه کانال هدف |
| `REDIS_URL` | URL اتصال به Redis |
| `DATABASE_URL` | اختیاری برای آینده |

## استقرار روی Vercel

1. تمام متغیرهای محیطی ذکر شده را در Vercel تنظیم کنید.
2. مطمئن شوید `REDIS_URL` به سرویس ابری (مثلاً Upstash) اشاره می‌کند.
3. وبهوک تلگرام را به آدرس `/api/telegram/webhook` تنظیم کنید و سکرت را هم‌ارزش `TELEGRAM_WEBHOOK_SECRET` قرار دهید.
4. دستورهای زیر را اجرا کنید:

```bash
cd web
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-01253f29
```

## ساختار پوشه‌ها

```
web/
  src/
    app/               # App Router صفحات و API Routes
    components/        # کامپوننت‌های UI
    lib/               # لایه سرویس‌ها و هلسپرها
  public/              # دارایی‌های استاتیک
```

## سرویس‌های اصلی

- `src/lib/openai.ts`: ساخت سناریوی ویدیویی
- `src/lib/sora.ts`: کنترل چرخه تولید ویدیو توسط Sora
- `src/lib/youtube.ts`: آپلود ویدیو در YouTube Data API
- `src/lib/pipeline.ts`: ارکستریشن کامل خط لوله
- `src/app/api/*`: اندپوینت‌های REST برای webhook، اجرای دستی و گزارش وضعیت

## یادداشت‌ها

- اجرای کامل خط لوله زمان‌بر است؛ در محیط واقعی پیشنهاد می‌شود مراحل سنگین در پردازش‌های پس‌زمینه یا صف اجرا شوند.
- خروجی‌های Sora و YouTube در Redis ذخیره می‌شوند تا داشبورد بتواند وضعیت را نمایش دهد.
- برای جلوگیری از تایم‌اوت تلگرام، در صورت نیاز مکانیزم صف‌بندی و پاسخ اولیه سریع اضافه کنید.

استفاده‌ی بهینه!
