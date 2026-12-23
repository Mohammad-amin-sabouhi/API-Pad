# API Pad

**مدیرکلیدهای API هوش مصنوعی — سبک نظام‌نامه چاپی** · Lightweight AI API key manager with a letterpress/print aesthetic.

![version](https://img.shields.io/badge/version-2.2.0-15130f) ![license](https://img.shields.io/badge/license-MIT-1f4d2b) ![platform](https://img.shields.io/badge/platform-Windows%2010%2F11-7c211a) ![deps](https://img.shields.io/badge/dependencies-zero-8a5a12)

A fully **portable, offline, zero-dependency** desktop app (single ~7.9 MB exe) to store, test and organize your AI provider API keys — OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter, Mistral, xAI, Ollama, Together, custom OpenAI-compatible endpoints and more. Everything stays on your machine: no telemetry, no cloud, no accounts.

---

## 🇮🇷 فارسی

### امکانات

- **چند کلید برای هر پرووایدر** با ساختار درختی کشویی: پرووایدر ← زیرمنوی کلیدها ← جزئیات هر کلید
- **تست زنده** کلیدها (اعتبارسنجی + فهرست مدل‌ها + تأخیر پاسخ) و «تست همه» با نوار پیشرفت — در نسخه ویندوزی بدون محدودیت CORS
- **مدیریت دستی مدل‌ها**: افزودن/حذف مدل برای هر کلید + به‌روزرسانی خودکار با تست
- **سیستم اعتبار و مصرف**: سقف اعتبار (کریدت/توکن/دلار)، مقدار مصرف و تاریخ انقضا برای هر کلید + نوار پیشرفت رنگی
- **نوتیف‌ها**: هشدار رو‌به‌اتمام/اتمام اعتبار، نزدیک شدن و رسیدن تاریخ انقضا و کلیدهای نامعتبر — با شمارنده روی زنگ و داشبورد
- **کپی سریع**: کلید | Base URL | مدل‌ها | متغیر محیطی (.env) | دستور curl | JSON
- **خزانه رمزنگاری‌شده** AES-256-GCM با رمز دلخواه + قفل خودکار
- **دوزبانه** فارسی (راست‌به‌چپ، تقویم شمسی) / English
- **تم**: تاریک/روشن/سیستم + ۱۰ رنگ + رنگ دلخواه + زوم رابط
- **نوار کناری جمع‌شونده**، پنل فرمان، جستجو، فیلتر و مرتب‌سازی کلیدها و پرووایدرها
- **پشتیبان‌گیری**: خروجی JSON و .env + نسخه پشتیبان خودکار (data.json.bak)
- رابط با ظاهر **کاغذ و جوهر**: سایه‌های آفست، بافت گرین، فونت Vazirmatn و JetBrains Mono

### اجرا

فایل `ApiPad.exe` را اجرا کنید — بدون نصب. داده‌ها در `data.json` کنار exe ذخیره می‌شوند (در پوشه‌های فقط‌خواندنی به `%AppData%\ApiPad` منتقل می‌شوند).

**پیش‌نیاز**: Windows 10/11 + [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (معمولاً از قبل نصب است).

### میان‌برها

`Ctrl+K` پنل فرمان · `Ctrl+F` جستجو · `Ctrl+B` جمع/باز نوار کناری · `Ctrl+Shift+T` تست همه · `1..4` تغییر نما · `Esc` بستن · `Ctrl+Shift+L` قفل خزانه

### ⚠️ امنیت

فراموشی رمز خزانه یعنی بازیابی‌ناپذیری داده‌ها — رمز را جایی ذخیره کنید.

---

## 🇬🇧 English

### Features

- **Multiple keys per provider** in a collapsible tree: provider → keys submenu → key details
- **Live key testing** (validity + model list + latency), batch "test all" with progress — CORS-free on the Windows build
- **Manual model management**: add/remove models per key, auto-refreshed on test
- **Credit & usage tracking**: limit (credits/tokens/USD), used amount and expiry date per key, with a colored progress bar
- **Notifications**: quota depletion, expiry warnings and invalid keys, with a live badge
- **Quick copy**: key | base URL | models | .env variables | curl | JSON
- **Encrypted vault** (AES-256-GCM) with optional auto-lock
- **Bilingual UI**: Persian (RTL, Jalali calendar) / English
- **Theming**: dark/light/system + 10 accents + custom color + UI zoom
- Collapsible sidebar, command palette, search, filters, sorting
- **Backups**: JSON & .env export + automatic `data.json.bak`
- Letterpress-style UI: offset hard shadows, paper grain, Vazirmatn + JetBrains Mono

### Run

Just run `ApiPad.exe` — no installation. Data lives in `data.json` beside the exe (falls back to `%AppData%\ApiPad` on read-only folders).

**Requirement**: Windows 10/11 + [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (usually preinstalled).

### Build from source

```
UI (single file):    python3 build.py          # → dist/app.html
Windows exe:         copy dist/app.html go/assets/app.html
                     cd go
                     goversioninfo -icon ../icon/appicon.ico -manifest app.manifest -o rsrc_windows_amd64.syso versioninfo.json
                     GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H=windowsgui" -o ApiPad.exe .
```

For a quick look without any toolchain, open `go/assets/app.html` directly in a browser (browser mode stores data in localStorage; some providers block browser requests due to CORS).

### Repository layout

```
src/        app source (icons, presets, i18n, app logic, styles, html parts)
assets/     embedded fonts (Vazirmatn, JetBrains Mono — woff2)
icon/       application icons
go/         Windows shell (WebView2 host, data.json storage, export bridge)
build.py    assembles the single-file UI from src/
```

## License

MIT — see [LICENSE](LICENSE).
