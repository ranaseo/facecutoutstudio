# Face Cutout Studio

Marketing site for [facecutoutstudio.com](https://facecutoutstudio.com), built with Next.js (App Router) and deployed on Vercel. Public pages are static; the admin panel and client portal run on demand.

## Run locally

```bash
npm install
npm run dev
```

## Admin panel and client portal

- **Admin:** `/admin/` (password in the `ADMIN_PASSWORD` environment variable). Free trial leads, client orders, client accounts, blog posts, and the text and prices of the main pages.
- **Client portal:** `/portal/`. Clients log in with an account created in the admin, send orders with photos and download finished files.
- **Where data goes:** page text, prices and blog posts are files in `content/` and every admin save is a commit to this repo (Vercel redeploys in 1–2 minutes). Leads, orders, client accounts and uploaded files live in a private Vercel Blob store.
- **Prices in text:** write `{face}`, `{starter}` and so on in any content text; the current number from `content/prices.json` is filled in everywhere, including schema.

| Environment variable | What it's for |
| --- | --- |
| `ADMIN_PASSWORD` | Admin login password |
| `SESSION_SECRET` | Signs login cookies (32+ random characters) |
| `GITHUB_TOKEN` | Fine-grained token with Contents read/write on this repo, so admin saves can commit |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when the Blob store is connected to the project |
| `RESEND_API_KEY` (optional) | Email alerts for new leads and orders, and emails to clients |
| `MAIL_FROM` (optional) | Sender address on a domain verified in Resend |
| `NOTIFY_EMAIL` (optional) | Where alerts go (default facecutoutstudio@gmail.com) |

Locally, without these, the admin password is `admin`, uploads go to `.data/`, and saves write straight to `content/` (set `REPO_LOCAL=1` if a `GITHUB_TOKEN` is present in your shell).

## Where things live

| What | File |
| --- | --- |
| Prices | `content/prices.json` |
| Email, WhatsApp, "updated" date | `content/settings.json` |
| Service pages (text, specs, plans, FAQs, menu entries) | `content/services.json` |
| FAQ page | `content/faq.json` |
| Pricing page content | `content/pricing.json` |
| Homepage FAQ and plans | `content/home.json` |
| Blog posts | `content/blog/*.md` |
| File specs page | `src/app/(site)/file-specs/page.tsx` |
| Free trial form | `src/components/FreeTrialSection.tsx`, `src/components/TrialForm.tsx` |
| Redirects from old WordPress URLs | `next.config.ts` |
| Styles | `src/app/globals.css` |

## Deploy

Import the repository in Vercel (framework preset: Next.js), set the environment variables above and add `facecutoutstudio.com` under Project → Settings → Domains.
