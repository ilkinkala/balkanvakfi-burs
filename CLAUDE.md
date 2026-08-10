@AGENTS.md

# CLAUDE.md — Balkan Vakfı Burs (Scholarship) Website

Temporary standalone website that runs the **entire 2026 scholarship process** for the
Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı: public marketing pages, applicant
signup + application form, and the commission's review/decision panel. The mobile app is
**not** used for scholarships this year — this site is the whole pipeline.

> ⚠️ **Next.js 16** here has breaking changes vs. older versions. Read `AGENTS.md` and the
> guides in `node_modules/next/dist/docs/` before writing code. Notably: `params`/`searchParams`
> are **async Promises**, `cookies()` is async, and the request middleware file is **`proxy.ts`**
> (the `middleware` convention is deprecated).

## Stack
- **Next.js 16** (App Router) + **React 19** + **TypeScript** + **Tailwind CSS v4**.
- **Supabase** (`@supabase/supabase-js` + `@supabase/ssr`) — auth, Postgres, Storage.
- Fonts: **Fraunces** (display/serif) + **Inter** (body) via `next/font`.
- No emojis in UI — SVG icons only (`components/icons.tsx`). Brand gold `#C09456`, warm bg `#F5F4F0`, ink `#1F2230`.

## Backend — DEDICATED Supabase project
This site has its **own** Supabase project (separate from the app's `tyleqxjpnvvrxbhsoqic`):
- **Project ref:** `zvjutdflvaorbgfmkvwk` · URL `https://zvjutdflvaorbgfmkvwk.supabase.co`
- Org `elxahcaufydhyebpsjxq` (the user's connected account). Region `eu-central-1`. Free tier.
- Keys live in `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

The schema is a **faithful copy** of the mobile app's scholarship system so the data model,
RLS, roles, status flow, and legal texts are identical. Source contract:
`development/balkanvakfi/docs/scholarship/CLAUDE.md`.

Tables: `profiles` (id, name, email, phone, `is_admin`, `is_council_member`),
`scholarship_applications` (full form + review trail), `scholarship_settings` (singleton
dated window, seeded `is_open = true`). Private storage bucket `documents`
(path `<uid>/<appId>/<file>`, signed-URL reads). Triggers: `handle_new_user` (auto-creates a
profile on signup from `signUp` `options.data`), `prevent_privilege_escalation` (freezes
`is_admin`/`is_council_member` for non-admins). All migrations were applied via MCP.

### Making someone a reviewer
Council/admin flags are set by hand. After the person signs up on the site:
```sql
update public.profiles set is_council_member = true where email = 'person@example.com'; -- Kurul
update public.profiles set is_admin = true          where email = 'admin@example.com';  -- Yönetim
```

## Roles & flow (same as the app)
- Applicant: any signed-up user. Reviewer = `is_admin || is_council_member` (hard-checked in `/panel`).
- Status: `pending` → council `Onayla`→`admin_review` / `Geri Bildirim`→`revision` / `Reddet`→`rejected`;
  admin (on `admin_review`) `Onayla`→`approved` / `Reddet`→`rejected`. All decisive actions double-confirm.
- One active application per applicant; gated by the `scholarship_settings` window.

## Routes (`app/`)
- `/` — marketing landing (`page.tsx`, `components/Faq.tsx`).
- `/kayit`, `/giris` — signup / login. `/auth/callback` — email-confirmation exchange.
- `/basvuru` — applicant: window/closed/status/form + revision resubmit. The big client component.
- `/panel` — reviewer list (tabs by status). `/panel/[id]` — full detail + document download + decisions + print-to-PDF. `/panel/ayarlar` — admin window settings.
- `proxy.ts` — refreshes the Supabase session cookie and redirects unauthenticated `/basvuru` + `/panel` to `/giris`.

## 2026-08-04 additions
- **New status `under_review` + student self-service:** flow is now `pending` (= "Alındı";
  student sees a full read-only summary of their application on `/basvuru` — documents listed as
  uploaded/missing WITHOUT download links — and can freely update it, form prefilled, existing
  files/signature kept unless replaced) → council clicks **İncelemeye Al** on `/panel/[id]` →
  `under_review` (student locked out, DB-enforced: the applicant-update RLS policy only allows
  `pending`/`revision`) → council decisions (Onayla/Geri Bildirim/Reddet) only open from
  `under_review`. Revision resubmits also keep unchanged files now. `/panel` has an "İncelemede"
  tab. Migration `supabase/migrations/20260804_under_review_status.sql` (status CHECK constraint)
  — applied 2026-08-04 along with the reference/no_tr_address one.
- **Upload compression:** `lib/image.ts` (`prepareUpload`) downscales images to 1600px longest
  edge + JPEG q0.7 in the browser before upload (mirrors the app's `imageCompress.ts`); PDFs pass
  through with a 10 MB cap enforced in `/basvuru` validation. Submit reuses one app id across
  retries (`appIdRef`) so failed attempts don't orphan storage files.
- **Reference field:** optional `reference_person` column ⇒ `referencePerson` in the contract,
  own "Referans" section in the form, shown in `/panel/[id]`. Migration:
  `supabase/migrations/20260804_reference_person.sql` — **must be run in the SQL Editor before deploy.**
- **"No Türkiye address yet" checkbox:** `no_tr_address` column ⇒ `noTrAddress`; checking it hides
  and skips the required Türkiye Adresi textarea (same migration file). Panel shows
  "Henüz belli değil (öğrenci güncelleyecek)".
- **Reviewer lockout:** admins/council members hitting `/basvuru` get a "Komisyon üyeleri başvuru
  yapamaz" card linking to `/panel` (mode `'reviewer'`).
- **Signup:** password must be typed twice (`/kayit`).
- **Print includes documents:** `/panel/[id]` mints signed URLs for all uploads and renders them
  inline under "Belge Görüntüleri" (screen + print; `.doc-print` avoids page breaks). The download
  button grid is now `no-print`. PDF uploads render inline too (2026-08-10): `components/PdfPages.tsx`
  rasterizes every page (max 20) to a JPEG via `pdfjs-dist` (worker served from
  `public/pdf.worker.min.mjs` — re-copy from `node_modules/pdfjs-dist/build/` after upgrading the
  package). Multi-page PDFs use `.doc-print-multi` so the box may break across print pages while
  each `.pdf-page-img` stays whole.
- **Real logo:** official wings logo at `public/logo-icon.png` (+ full `public/logo.png`), used in
  `BrandMark` (header/footer/auth) and the `/panel/[id]` print header.

## 2026-08-10 additions
- **PDF uploads render in print output** — see the "Print includes documents" bullet above
  (`components/PdfPages.tsx`, `pdfjs-dist`).
- **İmzalı Belgeler (official signed documents):** `/panel/[id]/belgeler` rebuilds the same
  document set the mobile app generates with expo-print (petition w/ blank board-signature
  table, Bursiyer Karnesi, Taahhütname, Adli Durum, KVKK, Sosyal Medya), each with the
  applicant's stored drawn signature underneath and dated with `submittedAt ?? createdAt`.
  Markup lives in `components/OfficialDocs.tsx` (mirrors the app's
  `src/lib/scholarshipPdf.ts` — keep in lockstep); styles are the `odoc-*` classes in
  `globals.css` (screen = stacked papers, print = one document per A4 page). Linked from the
  "İmzalı Belgeler" button on `/panel/[id]`. Commission downloads via Yazdır → "PDF olarak
  kaydet". Generated on demand from DB + storage, so it works retroactively for every
  already-submitted application — no backfill.

- **Automatic applicant emails (LIVE 2026-08-10):** Postgres triggers
  (`notify_applicant_on_insert` / `notify_applicant_on_status`, migration
  `supabase/migrations/20260810_notify_applicant_trigger.sql` — repo copy has a placeholder
  secret; the real one is applied in the DB) call the `notify-applicant` edge function
  (`supabase/functions/notify-applicant/index.ts`, deployed with `verify_jwt=false`, auth =
  `x-notify-secret` header) via pg_net on INSERT (başvuru alındı) and on status change to
  `revision` (with kurul notu) / `approved` / `rejected` (with gerekçe). Function sends via
  **Resend**; secrets `RESEND_API_KEY`, `NOTIFY_WEBHOOK_SECRET`, `MAIL_FROM` set with
  `npx supabase secrets set --project-ref zvjutdflvaorbgfmkvwk`. Email failures never block
  the DB write (exception swallowed in trigger). **PENDING:** Resend domain verification for
  `balkanvakfi.org.tr` (DNS at Ansolon, cPanel https://balkanvakfi.org.tr:2083) — until then
  `MAIL_FROM` is the resend.dev test sender which only delivers to the account owner's inbox;
  after verification set `MAIL_FROM="Balkan Vakfı Burs <burs@balkanvakfi.org.tr>"` and
  redeliver nothing (triggers unchanged). Beyan ve Taahhüt split to its own page in
  `OfficialDocs` + İMZA cell centering same day.

## Shared code (`lib/`)
- `scholarship-constants.ts` — types, options, status labels, `UPLOADS`, `CONSENTS` (the **verbatim** legal declaration texts). Ported from the app; keep in lockstep.
- `validation.ts` — passport/TC-kimlik/email/IBAN sanitizers + validators (ported byte-for-byte).
- `scholarship.ts` — data layer (mapping, `uploadFile`/`signedUrl`, applicant + reviewer + settings ops, `getMyProfile`). Uses the **browser** client (RLS enforces access).
- `supabase/client.ts` (browser), `supabase/server.ts` (RSC/route handlers).

## PDFs
Unlike the app (expo-print), the web **does not generate** student/council PDFs. The commission
reviews on-screen at `/panel/[id]` and uses the browser **Print → Save as PDF** (`.print-area` /
`.no-print` CSS). Individual uploaded documents download via 1-hour signed URLs. The
`student_pdf_url`/`council_pdf_url` columns stay null for web submissions.

## Conventions
- Turkish everywhere, formal/institutional tone.
- CSS design tokens + utility classes (`.card`, `.input`, `.btn`, `.chip`, `.label`) live in `app/globals.css`; prefer them over ad-hoc Tailwind for form chrome.
- Interactive pages are client components (`'use client'`) that call the data layer directly; RLS is the real security boundary.
- After edits run `npm run build` (type-checks + lints). Dev: `npm run dev`.

## Deploy
**LIVE at https://balkanvakfi-burs.vercel.app** (Vercel project `balkanvakfi-burs`, linked via
`.vercel/`; both `NEXT_PUBLIC_SUPABASE_*` env vars set for Production + Preview). Redeploy:
`npx vercel --prod --yes`. Still pending: subdomain `burs.balkanvakfi.org.tr` (CNAME → Vercel)
linked from the WordPress site's menu, and Supabase Auth URL Configuration (Site URL + redirect
allow-list `.../auth/callback` — low urgency while the auto-confirm trigger means no auth emails
are sent). See `SETUP.md`.
