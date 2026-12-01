# Lumora — 3D fintech product site

> **Money that moves at the speed of your business.**
> A production-style marketing site for *Lumora*, a fictional corporate-cards & payments SaaS, built for the Olentra 3D website challenge.

The page opens on an interactive **3D payment card** (React Three Fiber) that tilts with your pointer, floats in a procedural studio-lit scene and can be flipped. Below it are product features, how it works, security & compliance, pricing (monthly/annual toggle), company details with testimonials, an FAQ and a **“Request a demo” form that sends a real email** through a **Bun + Elysia** API over **SMTP** (e.g. Gmail with an app password).

| | |
|---|---|
| **Live site** | https://lumora-web-svg-adnan1.vercel.app |
| **API** | https://lumora-api-svg-adnan1.vercel.app ([`/health`](https://lumora-api-svg-adnan1.vercel.app/health)) |
| **Video walkthrough** | _add your Loom / YouTube (unlisted) link_ |

| 3D hero (desktop) | Reduced-motion fallback | Mobile |
|---|---|---|
| ![3D hero with the interactive Lumora payment card](docs/screenshots/desktop-hero.png) | ![Static card shown when prefers-reduced-motion is set](docs/screenshots/reduced-hero.png) | ![Mobile layout of the hero](docs/screenshots/mobile-hero.png) |

---

## Contents
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [How the contact email works](#how-the-contact-email-works)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [Performance & accessibility](#performance--accessibility)
- [Testing](#testing)

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["Next.js page<br/>(static HTML + React)"]
        R3F["3D hero<br/>React Three Fiber<br/>(client-only, lazy)"]
        Form["Request-a-demo form<br/>client-side validation"]
    end

    subgraph VercelWeb["Vercel (CDN)"]
        Next["Next.js 15 App Router<br/>statically prerendered"]
    end

    subgraph VercelAPI["Vercel (Functions · Bun runtime)"]
        API["Bun + Elysia API"]
        CORS["CORS allow-list<br/>FRONTEND_ORIGIN"]
        RL["Per-IP rate limit"]
        Val["Schema validation (Elysia t)<br/>+ honeypot"]
        Mail["Nodemailer"]
    end

    SMTP[("SMTP server<br/>smtp.gmail.com:465<br/>app password")]
    Inbox["Team inbox (MAIL_TO)"]
    Sender["Submitter's inbox<br/>(auto-reply)"]

    Next -->|HTML/JS| UI
    UI --> R3F
    UI --> Form
    Form -->|"POST /api/contact (JSON, HTTPS)"| API
    API --> CORS --> RL --> Val --> Mail
    Mail -->|TLS| SMTP
    SMTP --> Inbox
    SMTP --> Sender
```

The frontend is a fully static page served from Vercel's edge; the only dynamic part is the contact form, which calls the separate Bun API. Keeping the API separate means SMTP credentials live **only** on the backend and never reach the browser or the frontend build.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend framework | **Next.js 15** (App Router, TypeScript) | Static prerendering, great Core Web Vitals, first-class Vercel deploys |
| 3D | **Three.js + React Three Fiber 9 + drei 10** | Declarative scene graph in React; drei gives `RoundedBox`, `Environment`/`Lightformer`, `Float`, `ContactShadows`, `Sparkles` |
| Styling | **Tailwind CSS v4** | Design tokens via `@theme`, zero-runtime CSS |
| Backend runtime | **Bun** | Fast startup, native TypeScript, built-in test runner |
| API framework | **Elysia** | Typed routes with built-in TypeBox (`t`) validation, lifecycle hooks, CORS plugin |
| Email | **Nodemailer** over SMTP (TLS) | The standard, battle-tested SMTP client; works with Gmail app passwords |
| Hosting | **Vercel** for both: `lumora-web` (Next.js) and `lumora-api` (Elysia on the Bun runtime) | One platform, two projects; an optional `Dockerfile` is included for self-hosting |

## Project structure

```
olentra-fintech/
├── frontend/                      # Next.js app (deploy to Vercel)
│   ├── src/app/                   # layout (metadata, fonts, skip link), page, global styles
│   ├── src/components/
│   │   ├── three/CardScene.tsx    # R3F scene: card, lights, environment, pointer tilt
│   │   ├── three/cardTextures.ts  # card front/back drawn to <canvas> → CanvasTexture
│   │   ├── HeroVisual.tsx         # dynamic(ssr:false) + reduced-motion / no-WebGL fallback
│   │   ├── CardFallback.tsx       # static CSS card (SSR, loading state, fallback)
│   │   ├── Contact.tsx            # accessible demo-request form
│   │   └── …                      # Nav, Hero, Features, Security, Pricing, About, Faq, Footer
│   ├── src/lib/                   # content data + API client
│   └── .env.example
├── backend/                       # Bun + Elysia API (deploy to Vercel)
│   ├── src/index.ts               # server entry
│   ├── src/create-app.ts      # routes, CORS, rate limit, error handling
│   ├── src/schema.ts              # request validation schema (Elysia t / TypeBox)
│   ├── src/mailer.ts              # Nodemailer SMTP transport
│   ├── src/templates.ts           # HTML/text email templates (escaped)
│   ├── src/rate-limit.ts          # in-memory fixed-window limiter
│   ├── src/config.ts              # typed env loading
│   ├── tests/api.test.ts          # bun test suite
│   ├── vercel.json                # bunVersion → Bun runtime on Vercel
│   ├── Dockerfile                 # optional, for self-hosting
│   └── .env.example
└── README.md
```

## Local setup

**Prerequisites:** Node.js 20+ (for Next.js), [Bun](https://bun.sh) 1.1+.

```bash
# 1. Backend
cd backend
cp .env.example .env          # fill in SMTP_* and MAIL_* (see below)
bun install
bun run dev                   # → http://localhost:3001  (GET /health)

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:3001
npm install
npm run dev                   # → http://localhost:3000
```

Without SMTP variables the API still starts; `POST /api/contact` then answers `503` with a clear *“Email service is not configured”* message, which the form displays.

### Getting a Gmail app password
1. Turn on 2-Step Verification for the Google account.
2. Open <https://myaccount.google.com/apppasswords>, create an app password (e.g. “Lumora API”).
3. Put the 16-character value in `SMTP_PASS` (spaces are stripped automatically). Use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, and the same Gmail address for `SMTP_USER` and `MAIL_FROM`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `3001` | Port the API listens on (most hosts inject this) |
| `FRONTEND_ORIGIN` | **yes in prod** | `http://localhost:3000` | Comma-separated CORS allow-list, e.g. `https://lumora.vercel.app` |
| `SMTP_HOST` | **yes** | – | SMTP server, e.g. `smtp.gmail.com` |
| `SMTP_PORT` | no | `465` | `465` = implicit TLS, `587` = STARTTLS |
| `SMTP_SECURE` | no | `true` if port is 465 | Override TLS mode |
| `SMTP_USER` | **yes** | – | SMTP username (your Gmail address) |
| `SMTP_PASS` | **yes (secret)** | – | SMTP **app password** — never commit |
| `MAIL_TO` | **yes** | – | Inbox that receives demo requests |
| `MAIL_FROM` | no | `Lumora Website <SMTP_USER>` | From header (Gmail requires your own address) |
| `AUTO_REPLY` | no | `true` | Send a confirmation email to the submitter |
| `RATE_LIMIT_MAX` | no | `5` | Max contact submissions per IP per window |
| `RATE_LIMIT_WINDOW_MS` | no | `600000` | Rate-limit window (10 min) |
| `TRUST_PROXY` | no | `true` | Read client IP from `X-Forwarded-For` (set on Vercel) |

### Frontend (`frontend/.env.local` / Vercel project settings)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **yes** | Public URL of the backend, no trailing slash (e.g. `https://lumora-api-svg-adnan1.vercel.app`). Inlined at build time — redeploy after changing it. |
| `NEXT_PUBLIC_SITE_URL` | no | Public site URL for Open Graph metadata |

> Only `NEXT_PUBLIC_*` values reach the browser, and none of them are secrets.

## How the contact email works

```mermaid
sequenceDiagram
    autonumber
    participant U as Visitor
    participant F as Next.js form
    participant A as Elysia API
    participant S as SMTP (Gmail)
    U->>F: Fill in & submit
    F->>F: Client validation (instant, accessible errors)
    F->>A: POST /api/contact {name,email,company,…,website}
    A->>A: CORS check (FRONTEND_ORIGIN)
    A->>A: Per-IP rate limit → 429 + Retry-After
    A->>A: Schema validation (Elysia t) → 422 with field issues
    A->>A: Honeypot filled? → fake 200, nothing sent
    A->>S: sendMail → MAIL_TO (Reply-To = visitor)
    A-->>S: sendMail → visitor (auto-reply, best-effort)
    S-->>A: 250 OK
    A-->>F: 200 {ok:true,message}
    F-->>U: Success message (aria-live)
```

- **Validation twice:** the browser validates for instant feedback; the server validates again with an Elysia `t.Object` schema (length limits, email format, enum values). Unknown fields are stripped. Errors come back as `422 { issues: [{ field, message }] }` and are mapped onto the matching form fields.
- **Email content:** a branded HTML email plus a plain-text alternative. All user input is HTML-escaped and CR/LF is stripped from header values (subject, reply-to name) to prevent header injection. `Reply-To` is the visitor, so the team can just hit reply.
- **Auto-reply:** an optional confirmation goes to the visitor; if it fails it is logged but never fails the request.
- **Failure modes:** SMTP not configured → `503`; SMTP error (auth, network) → `502`; both return a friendly message, the real error is only logged server-side.

### API reference

| Method | Path | Response |
|---|---|---|
| `GET` | `/health` | `200 { status: "ok", uptimeSeconds, emailConfigured, timestamp }` |
| `POST` | `/api/contact` | `200` sent · `400` bad JSON · `422` validation · `429` rate-limited · `502` SMTP error · `503` SMTP not configured |

## Deployment

Both halves run on **Vercel** as two separate projects, so there is one dashboard, HTTPS everywhere and no server to babysit.

| Project | Root directory | Framework | Production URL |
|---|---|---|---|
| `lumora-web` | `frontend` | Next.js | https://lumora-web-svg-adnan1.vercel.app |
| `lumora-api` | `backend` | Elysia (Bun runtime) | https://lumora-api-svg-adnan1.vercel.app |

### How the backend runs on Vercel
- Vercel [detects Elysia](https://vercel.com/docs/frameworks/backend/elysia) from `src/index.ts`, which **default-exports** the app (`app.listen()` is not used on Vercel; `src/index.ts` only calls it when the `VERCEL` env var is absent, so `bun run dev` still works locally).
- `backend/vercel.json` sets `"bunVersion": "1.4.x"` to run on the **Bun runtime**.
- Every request is served by a Vercel Function (Fluid compute). SMTP uses **port 465** (implicit TLS) by default because Vercel blocks port 25; 465 and 587 are allowed.
- ⚠️ **The rate limiter is in-memory.** On serverless, limits are tracked per warm function instance, so they are best-effort (they throttle bursts from one IP, but are not a global hard cap and reset on cold starts). For strict limits use Vercel Firewall rate limiting or a shared store such as Upstash Redis.

### Deploy from scratch
1. **Push the repo to GitHub** and import it in Vercel **twice**:
   - Project `lumora-api` → *Root Directory* `backend` (framework preset: Elysia).
   - Project `lumora-web` → *Root Directory* `frontend` (framework preset: Next.js).
2. **Set environment variables** (Settings → Environment Variables):
   - `lumora-api`: `FRONTEND_ORIGIN` (the web URL(s), comma-separated), `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `TRUST_PROXY=true`, plus the secrets from [Enabling email](#enabling-email).
   - `lumora-web`: `NEXT_PUBLIC_API_URL` = the API URL (no trailing slash), `NEXT_PUBLIC_SITE_URL` = the web URL.
3. **Deployment Protection:** for public access set *Settings → Deployment Protection → Vercel Authentication* to **Disabled** on both projects (or at least not covering Production), otherwise visitors get a Vercel login wall.
4. **Redeploy** whenever you change env vars. `NEXT_PUBLIC_*` values are inlined at build time and backend values are read at function start, so a new deployment is needed for either to take effect.
5. Verify: `curl https://<api>/health`, then submit the form on the live site.

> CORS: `FRONTEND_ORIGIN` must contain every origin the site is served from (the stable production domain and any custom domain). Preview URLs are not allowed unless you add them.

### Enabling email
The API is deployed and fully wired, but the SMTP secrets are intentionally **not** set, so `POST /api/contact` currently answers `503 Email service is not configured`. To turn email on:

1. In Google Account → Security, enable **2-Step Verification**, then create an app password at <https://myaccount.google.com/apppasswords>.
2. In Vercel open project **`lumora-api` → Settings → Environment Variables** and add (Production; mark `SMTP_PASS` as *Sensitive*):

   | Variable | Value |
   |---|---|
   | `SMTP_USER` | your Gmail address, e.g. `you@gmail.com` |
   | `SMTP_PASS` | the 16-character app password (spaces are ignored) |
   | `MAIL_TO` | inbox that should receive demo requests |
   | `MAIL_FROM` | *(optional)* e.g. `Lumora Website <you@gmail.com>` — defaults to `SMTP_USER` |

   `SMTP_HOST=smtp.gmail.com` and `SMTP_PORT=465` are already set.
3. **Redeploy `lumora-api`** (Deployments → ⋯ on the latest → *Redeploy*). Env changes only apply to new deployments.
4. Check `GET /health` → `"emailConfigured": true`, then submit the form on the live site. You should receive the lead email and the visitor gets an auto-reply.

### Self-hosting the backend (optional)
`backend/Dockerfile` runs the same app with `bun src/index.ts` on any Docker host (`docker build -t lumora-api . && docker run -p 3001:3001 --env-file .env lumora-api`). Note that some hosts block outbound SMTP on free plans (e.g. Render free, Railway Hobby).

## Security notes
- **No secrets in git.** All credentials come from environment variables; `.gitignore` excludes every `.env*` file except the `.env.example` templates, which contain placeholders only.
- **SMTP credentials stay server-side.** The browser only knows the public API URL.
- **App password, not account password.** Revocable at any time from the Google account without touching the real password.
- **CORS allow-list** limited to `FRONTEND_ORIGIN` (methods `GET, POST, OPTIONS`, header `Content-Type`).
- **Abuse protection:** per-IP rate limit (applied before parsing, so invalid floods are throttled too), honeypot field, strict body schema with length limits.
- **Injection-safe emails:** HTML escaping and header-newline stripping on all user input.
- **Hardening headers** on API responses (`nosniff`, `no-referrer`, `DENY` framing) and on the site via `next.config.ts`; `X-Powered-By` disabled.
- **Opaque errors:** internal errors are logged, never returned to the client.
- The rate limiter is in-memory: per function instance on Vercel, so it is best-effort. Use Vercel Firewall rate limits or Upstash Redis for a strict global limit.

## Performance & accessibility
- The page is **statically prerendered**; Three.js is **code-split** and loaded with `next/dynamic({ ssr: false })` only after hydration. A CSS card is rendered on the server and shown while the 3D chunk loads.
- Card artwork is drawn on a `<canvas>` and used as a texture, and the studio lighting uses drei `Lightformer`s, so **no models, HDRs or font files are downloaded** for the scene.
- The WebGL loop **pauses when the hero scrolls out of view** (IntersectionObserver → `frameloop="never"`) and DPR is capped at 2.
- **`prefers-reduced-motion`**: the 3D scene is replaced by a static card and all CSS animation is disabled. Devices without WebGL get the same fallback.
- Semantic landmarks (`header/nav/main/section/footer`), one `h1`, labelled sections, a **skip link**, visible `:focus-visible` rings, keyboard-operable mobile menu (Esc closes), a “Flip card” button as the keyboard alternative to pointer interaction, a labelled 3D region (`role="img"`), native `<details>` FAQ, and a form with real `<label>`s, `aria-invalid`/`aria-describedby` errors and an `aria-live` status region. Text colours meet WCAG AA contrast on the dark background.

## Testing

```bash
cd backend && bun test        # 10 tests: health, 503 without SMTP, 422 validation, honeypot, rate limit, CORS, SMTP failure, escaping
cd backend && bun run typecheck
cd frontend && npm run lint && npm run build   # type-checks and builds
```

Manual smoke test against a running API:
```bash
curl localhost:3001/health
curl -X POST localhost:3001/api/contact -H 'content-type: application/json' \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","message":"We would like a demo."}'
```

---
*Lumora is a fictional brand created for this challenge. Card numbers and company figures on the site are illustrative only.*
