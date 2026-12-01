# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Chosen by the user:

| Technology | Role |
|---|---|
| React + TypeScript | Core: app architecture and typed components |
| Tailwind CSS 4 | Core: styles, responsive layout and design tokens |
| shadcn/ui | Core: accessible, customizable components |
| React Router DOM | Routing |
| Motion for React | Animations, transitions and gestures |
| Lottie | Animations on the welcome screen, following the LottieFiles `motion-design` skill (installed in `.agents/skills/motion-design`). Still open: the player library (e.g. `@lottiefiles/dotlottie-react`) and where the animations come from (LottieFiles library, custom-made, or Creator MCP) |
| Lucide React | Iconography |
| Playwright | QA: visual and functional tests |
| Vite | Build tool and dev server |
| vite-plugin-pwa | Makes the app installable as a PWA |
| Supabase | Database (and the natural place for auth) |

## Users

- **Angela**: the owner and the reason the app exists. She's a passionate book lover who uses it to publish the books and editions she'd love to be given.
- **Friends and family**: they open the app before a birthday, Christmas or any other occasion to find a book Angela wants and reserve it, so nobody else buys the same one.
- **Administrators**: Angela and the project owner (two admins). Exactly what admins can do beyond regular users is still to be defined.

Used on phones and computers alike: both need to be first-class.

## Product Purpose

A private gift list of books for Angela. She publishes books and editions she'd like to receive; friends and family reserve one to give her, which avoids duplicate gifts while keeping the surprise.

Success: every gift book reaches Angela exactly once, she never finds out in advance what she'll be given, and she never buys for herself a book someone has already reserved.

## Positioning

It isn't a generic wishlist or a shop. It's Angela's personal book space, with one rule built in: the person receiving the gift can't see what has been reserved, yet the app stops her from duplicating it. The intimate, close-circle scale (friends and family, not the public) is part of what it is.

## Operating Context

- Occasions: birthday, Christmas and other dates when people give gifts.
- Core flow: Angela publishes a book or edition → a friend or relative browses the list → reserves a book → buys it and gives it to her.
- Angela can also reserve books for herself (for example, before buying one herself).

## Capabilities and Constraints

Confirmed:
- Angela publishes books and editions.
- Regular users can reserve books that Angela has published.
- Angela **cannot see** which books are reserved.
- When Angela tries to reserve a book someone else has already reserved, the app doesn't let her. **Resolved 2026-11-30:** Angela sees every book the same way (no "reserved" marks, same reserve button); only if she tries to reserve one that's taken does she get a neutral message: "Este libro no está disponible ahora mismo." She never finds out unless she tries.
- **Collection screens (2026-11-30):** one shared screen for every collection. A grid of covers; tapping one opens the book's card with everything Angela published. Book fields: cover, title, author, where to buy it (store link), and a note from Angela. Everyone except Angela sees reserved books marked "Reservado", with no reserve button; they can filter by "Disponibles".
- Initial scope: a welcome screen and a side menu.
- Side menu: open by default (changed from "hidden by default" on 2026-11-30), floating, with an inset of about 12px from the top, bottom and left screen edges (raised from 4px on 2026-11-30) so it looks like it's floating. It is the first thing to build.
  - Desktop: open by default; it can collapse to an icon-only rail, and the app remembers each person's choice.
  - Mobile: closed by default; a button opens it.
  - Items (confirmed 2026-11-30): the edition categories **Tapa dura español**, **Tapa blanda español**, **Libros de bolsillo**, **Ediciones especiales**, **Ediciones especiales inglés**, plus **Administración** (only for the two admins, once auth exists). The app name at the top of the menu goes back to the home screen.
- Angela's books are organised by edition type (the categories above); some special editions are in English.
- Language: Spanish only.

Decided on 2026-11-30:
- **Sign-in:** email and password (Supabase Auth). Needs password recovery and password change.
- **Registration:** invite-only. Angela or the other admin invites each person from Administración; nobody else can sign up.
- **User settings (Configuración):** profile (name, photo or initial, email), appearance (accent colour, light/dark/automatic theme, reset), notifications (new books, reminders for reserved books before Angela's birthday or Christmas), security (change password, sign out on all devices), sign out, delete my account (tied to the privacy policy), link to "Mis reservas".
- **Mis reservas:** a screen where each person sees and cancels their own reservations.
- **Admin (Administración):** users (invite, see access, remove), special dates (Angela's birthday and other dates, for reminders or a countdown), collections (rename, reorder, add, delete).
- **Build order:** screens first, working on test data stored in the browser and clearly labelled as such; Supabase gets wired in afterwards without redesigning.

Built on 2026-11-30 (book pages):
- **Book page design (chosen 2026-11-30, variant A "portada de fondo"):** the cover, blurred, tints a full-bleed header (edges fade in so there is no hard line next to the side menu); sharp cover + title + author + Reservar on top; note and shops in cards below. Variants B (centred) and C (card) were tried and discarded.
- **Book page instead of a dialog.** `/coleccion/:slug/:bookId` (`src/features/collections/book-page.tsx`), inside the layout so the side menu stays and marks the collection. Old `?libro=id` links redirect. If a book moves collection, its URL follows.
- **Angela edits from that page** with the same form used to create.
- **Book form, basic version (user asked to grow it step by step, 2026-11-30):** up to 3 photos (the first is the cover, any can be made the cover), title, author (typed by Angela), section, and any number of shop links. Links are recognised by domain: Amazon (incl. amzn.to/amzn.eu) and Casa del Libro show their logo (`public/stores`), any other shop shows its domain. Language/publisher/ISBN/edition fields were removed; the description (note) was added back as its own step on 2026-11-30.
- **"Crear libro" in each collection.** Only Angela sees it. It opens a wide modal over the collection (URL `/coleccion/:slug/nuevo`), step by step (user request, 2026-11-30): 1 photos → 2 title, author, section (pre-selected) → 3 description (optional, saved as the book note, shown as "Nota de Angela") → 4 shop links → publish, which goes to the new book page. Closing with something filled asks to confirm. Editing stays on the book page with all parts together.

- **Calendario de salidas (2026-11-30, basic version; the user will say what to add):** "Calendario de salidas" in the side menu (group "Biblioteca") (`/calendario`, `src/features/releases/`). Each release: cover (optional), title, author, release date, shop link (optional, recognised like book links). Upcoming releases grouped by month with a countdown ("En 3 días"); the next 7 days are highlighted; past ones under a collapsible "Ya han salido". Only Angela adds, edits and removes (modal); everyone else only views. Starts empty: no invented releases. Not linked to the collections yet.

- **Wishes and the Estantería (shelf), 2026-11-30:** every book in the sections/collections is a *wish* (the side-menu group is now called "Deseos"). Only Angela sees "Ya lo tengo" on a book page and on each calendar release; after confirming, the book leaves the wish list (no longer shown in its collection or reservable) and goes to the **Estantería** (`/estanteria`, group "Biblioteca" in the menu next to the calendar). The shelf shows covers standing on wooden planks, newest first; now only Angela can enter it (see Two modes); family still sees \"Angela ya lo tiene\" on the book page. Tapping a cover shows the details; Angela can "Devolver a la lista" (back to its collection) or, for ones that came from the calendar (no collection), "Quitar de la estantería". If someone had reserved a book Angela marks as owned, their "Mis reservas" shows "Angela ya lo tiene en su estantería"; Angela still never sees reservations.

- **Two modes (concept change, 2026-11-30):** the app is a gift wish list with reservations **plus** Angela's reading tracker. Angela switches mode with a toggle at the top of the side menu (**Deseos ↔ Estantería**; collapsed rail shows one "Ir a…" icon). Each mode has its own menu:
  - *Deseos*: the sections (wishes) + "Novedades" → Calendario de salidas. Family only ever sees this mode.
  - *Estantería* (only Angela; others get a "solo lo ve ella" page): Mi estantería, Estadísticas, Añadir libro.
- **Reading tracker:** each shelf book has a reading state: **Pendiente, Leyendo, Leído, Abandonado** (states are per book, not menu items; "por leer" = Pendiente). "Ya lo tengo" asks for the **page count (required)** and the initial state; progress = current page / pages. Shelf-mode menu order: **Leyendo ahora** (own screen, the mode switch opens it: big progress, +10/+25 buttons, exact page field, "Lo he terminado", start a pending book), Mi estantería, Estadísticas, Añadir libro. Mi estantería: covers on planks with a **state mark = coloured dot with an icon** (▶ leyendo, ✓ leído, ✕ abandonado; Pendiente has no mark) and a legend above that is also the state filter (chosen 2026-11-30 over colour-only dots and one plank per state); tapping a book opens its reading sheet (state, pages, current page, started/finished dates, back to wishes or remove). Reaching the last page marks it Leído. "Añadir libro" (books that never were wishes) is a 3-step wizard: cover → title & author → state & pages. Estadísticas: read this year, pages read this year, reading now, pending; shelf by state; list of books read this year.
- **Deleting a book (2026-11-30, user's choice, simplest option):** Angela has "Borrar" on the book page (wishes only, not shelf books), with a confirmation. If someone else has reserved it, it can't be deleted and she's told: "No se puede borrar porque alguien ya lo ha reservado." This is a conscious exception to "the surprise is sacred" (she learns it's reserved, not by whom). If the reservation is her own, the book is deleted along with it.
- **Audit fixes and wish priority (2026-11-30):** "Mis reservas" is in the side menu (group "Regalos", Deseos mode). Configuración › Notificaciones depends on who's looking: family gets new books and reservation reminders; Angela gets calendar releases and her reading goal (never anything about reservations). Leyendo ahora shows "Lo que has apuntado" (last 3 quotes/notes of the main book) beside the progress, and its empty state links to Añadir libro and Mi estantería. Estadísticas has a yearly **reading goal** (Angela sets the number of books; shows progress, a marker for where she should be today, and a friendly pace line) and the shelf bars use each state's colour. **Wish priority:** on a book page Angela can toggle "Me hace mucha ilusión"; those books appear first in their collection with a heart, and family sees "Le hace mucha ilusión" on the book page.
- **Login, test version (2026-11-30, user: "vamos con el login"):** screens built on a test session (localStorage), ready to swap for Supabase Auth without redesign (`src/lib/auth.ts`). `/entrar` (email + password, show/hide password, one generic error that never reveals which emails are invited, "¿La has olvidado?"), `/recuperar-contrasena` (always says "Revisa tu correo", never confirms if the account exists), `/nueva-contrasena` (new password, also `?invitacion=1` for invited people to create theirs). Split layout: dark panel with covers in diagonal columns drifting endlessly, alternate columns up and down (user asked for this instead of the cover fan, 2026-11-30; still when reduced motion is on), with the name over a dark veil at the bottom; form on the right; on mobile the panel is a short band on top. Without a session everything redirects to /entrar and returns to the page you wanted afterwards; FAQ and legal pages stay public. "Cerrar sesión" works and starts from home on the next login. Test accounts (now removed) (buttons on the login screen fill them in); who signs in decides the viewer. Admin › invite has "Ver su invitación" to open the invitation screen.
- **Test notice removed (2026-11-30, user request):** the "Modo de prueba" box and the "Ver como" switch are gone from every page; who signs in (test accounts) decides whether the app shows Angela's or family's view. The login screen still lists the test accounts.
- **Shelf filter as a dropdown (2026-11-30, user request):** Mi estantería no longer has the row of status pills; filter and sort are two matching pill dropdowns next to the search ("Estado: Leídos 3 ▾", "Ordenar: Recientes ▾"). The status menu keeps each state's mark and count, so it still explains the marks on the covers.
- **Supabase backend (2026-11-30):** project "plataforma angela" (ref vjkjkwcwffamcemxfbyx, eu-west-1), CLI as a dev dependency, public URL/key in `.env.local`. Schema in `supabase/migrations/` (4 migrations): profiles, invitations, collections (the 5 sections seeded), books (photos, links, note, priority, owned_at), reservations (one per book), readings, reading_notes, reading_goals, releases, special_dates (Navidad seeded), storage buckets book-photos and avatars. Rules enforced by the database itself and verified with a rolled-back test: sign-up only with an invitation; only Angela publishes/edits books and the calendar; Angela can't read other people's reservations, can't reserve a taken book and can't delete a reserved one (`book_reserved`); family can't see the shelf; nobody promotes themselves to admin; anonymous users see nothing. The app still runs on browser test data until the screens are switched over.
- **Real login with Supabase Auth (2026-11-30):** test accounts removed. `/entrar` (signInWithPassword), `/crear-cuenta` (invited people create their password with signUp; the database rejects emails without an invitation; Supabase sends a confirmation email), `/recuperar-contrasena` + `/nueva-contrasena` (reset link). Who signs in decides the view from their profile (`is_angela`). Configuración: change password (checks the current one), sign out everywhere, delete my account (RPC `delete_own_account`; Angela can't delete hers). Administración › Usuarios reads/writes Supabase: invite (name, email, Familia / Administrador / Angela, the last only while there's no Angela), copies a `/crear-cuenta?correo=…` link to send by WhatsApp or email (no invitation email is sent yet), pending invitations can be copied or cancelled, "Quitar acceso" deletes the account (RPC `admin_remove_user`, never the last admin or Angela). Auth config pushed: site URL and redirects for localhost:5173, minimum password 8. First invitation: the project owner as admin (not Angela). Production URL still to be added to the redirects when the app is deployed. Books, reservations, shelf, calendar and settings data still live in the browser until each screen is moved to Supabase.
- **Clean delivery (2026-11-30, user request):** all test data removed. No sample books or reservations (`sample-books.ts` deleted); collections, shelf, calendar and reservations start empty. On first load each browser forgets the old test data once (`src/lib/clean-start.ts`), keeping appearance settings and the Supabase session. Error messages no longer mention a test mode. The decorative cover images (Supabase bucket `decoracion/portadas`, since 2026-12-01) stay only as decoration on the home page and the login screen.
- **Books and collections on Supabase (2026-11-30, code done, not yet tested signed in):** `src/lib/remote-store.ts` keeps the same `useBooks()` / `useCollections()` API the screens already used; each change shows at once and only the difference is sent (book row, reading, notes and quotes). New photos are uploaded to the `book-photos` bucket and the book stores their public URLs. Ids are UUIDs (book URLs now use them). Loads on sign-in, refreshes when the tab regains focus, clears on sign-out. Collection, book page and shelf show a loading skeleton until the data arrives. Reservations, calendar, special dates, profile and reading order still live in the browser.
- **Everything else on Supabase (2026-11-30, code done, not yet tested signed in):** `src/lib/remote-lists.ts`. Reservations (reserve/cancel go straight to the database; a taken book returns "no disponible"; Angela only ever receives her own), calendar releases (covers uploaded to `book-photos/salidas/…`), special dates, reading goals, profile (name and photo in the `avatars` bucket; the email is the account's and is read-only in Configuración) and notification preferences, and the order of "Leyendo ahora" (stored as `readings.position`). Deleting a book now waits for the database, so a reserved book is refused before leaving the page. Only appearance (theme, colours, shelf skin) stays per device in the browser. Test data was not migrated.
- **Full test and security audit (2026-12-01, user request):** end-to-end run with two temporary accounts (Angela and family), all deleted afterwards with their data and photos; Supabase left as before (only the owner's invitation, 5 collections, Navidad). Verified: publishing with photo, priority, reserve as family, Angela sees nothing reserved and gets "no disponible" / can't delete a reserved book, shelf, notes, goal, calendar with cover, special dates, profile. XSS/SQL-injection inputs are stored and shown as plain text (React escapes; supabase-js parameterises; no raw HTML anywhere). API attacked directly as anonymous, family and Angela: everything blocked. Fixed during the audit: family could read other people's emails (profiles now: own row, admins all); Angela could learn reserved books via `book_is_available()` (dropped); DB constraints allow only http/https shop links and only our own photo URLs; store links render only for http/https; storage select policies so Angela can delete book photos. Production build ships a Content-Security-Policy (no inline scripts: the theme script is `public/theme-init.js`) and a strict referrer policy, checked with the built app. Cookies: only `sidebar_state` plus local storage for the session and appearance, all strictly necessary, so no consent banner; privacy and cookies pages rewritten to match. Pending for go-live: hosting headers (frame-ancestors/X-Frame-Options, HSTS, nosniff), production URL in Supabase redirects, own SMTP for emails, leaked-password protection (Supabase paid plan), data controller and contact in the privacy page.
- **Calendar view and full width (2026-12-01, user request):** Calendario de salidas and Mis reservas now use the full page width (no max-width), like the collections. The calendar has a **Lista / Calendario** switch (remembered per device). Calendario is a month grid made with **FullCalendar v7** (`@fullcalendar/react`, theme "forma" mapped to the app's colours in `releases-calendar.css`, so it follows accent and light/dark), weeks start on Monday, Spanish. Each release shows on its day with its cover; tapping it opens the same card as in the list (edit, remove, shop, "Ya lo tengo"…). Angela can tap an empty day to add a release on that date. On mobile: one-letter weekdays and only covers. Loaded only when the calendar view is chosen.
- **Cloudflare security-audit skill run + fixes (2026-12-01):** quick-profile, source-only audit (report outside the repo in `~/security-audit-skill/los-libros-de-angela/run-1/`). No confirmed findings; fixed the one serious lead and the hardening notes (migration `20261201130000_refuerzos_auditoria_cloudflare.sql`, verified with a rolled-back test): invitations now carry a **secret code in the link** (`/crear-cuenta?correo=…&codigo=…`; without it the database refuses the sign-up), the profile and its role are created **only when the email is confirmed**, each invitation works once, invitation emails must be ASCII; sign-up errors give one generic message (no longer reveals who is invited); every read policy requires an existing profile (removing someone takes effect at once); profiles can only be removed through `admin_remove_user` (direct delete policy dropped); there is always at least one admin (remove, self-delete, self-demote, with locking); `releases.photo`/`profiles.photo_url` only accept our own storage URLs; reservations: the client only sets `book_id`; `secure_password_change` on; sign-out clears note drafts; post-login return path rejects backslashes. Realtime publishes no tables (checked). **Accepted by the user:** Angela can still learn, via the API, which books are reserved by trying to reserve them (same as the per-book "no disponible" already accepted).
- **Published on Vercel (2026-12-01):** production at https://los-libros-de-angela.vercel.app (Vercel project `los-libros-de-angela`, team `cristianlopgonzalez-7331s-projects`, Hobby). Connected to the GitHub repo: every push to `main` deploys to production, other branches get previews. Env vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` set in Vercel (production + preview). `vercel.json` rewrites every route to `index.html` (SPA). Supabase Auth `site_url` is the production URL; redirects allow production and localhost. Host security headers still pending (user chose to leave them for later).
- **Calendar → wishes:** once a release date has passed, Angela gets "Pasar a deseos" on it to choose the section; it becomes a wish and leaves the calendar.

- **Shelf redesign after the 2026-11-30 critique (user chose "all"):** the Estantería mode has its own warm paper-and-wood skin (`data-mode="estanteria"` on `<html>`, light and dark) and its own footer line; blue stays for actions. Leyendo ahora: the most recently started book is the hero over its blurred cover (same treatment as the book page), with the controls near the top on mobile; other books in compact rows with +10. Every reading change shows a toast with "Deshacer". Estadísticas: the year as a sentence (books and pages), books finished per month (single-series bars with hover detail and a hidden table), shelf by state with the same marks, and "Tu año en portadas". Mi estantería: search by title/author and sort (recent, title, author).

- **Later shelf decisions (2026-11-30):** warm paper skin is no longer the default; Configuración › Apariencia (Angela only) has "Color de la Estantería" (same as app or own accent) and "Fondo de la Estantería" (Normal / Papel cálido). Leyendo ahora keeps the full-bleed cover hero; "También estás leyendo" rows show pages and have ↑/↓ arrows to reorder (↑ on the first swaps it with the main book; order is saved). Reading sheet (chosen after trying 3 variants): full-height floating side panel on the right; the cover area on its colour stretches to fill spare height; below it progress without a box (bar + %, "Voy por la página [x] de [y]"), then state, a one-line source/dates, and actions at the bottom. **Notes and quotes (2026-11-30, user request):** not inside the sheet any more; on wide screens (≥1024px) a "Notas y citas" panel opens in the middle at the same time as the sheet, with two **tabs**, **Citas** and **Notas** (changed from side-by-side columns at the user's request), each with its own field (text + page) and list. Long entries show 3 lines and open in full on click; long words wrap so there's never horizontal scroll. The panel is large (up to 880×820px) once there are entries; empty, it only takes what it needs. Refinements (2026-11-30, user said "do them all"): unsaved text is kept per book and tab (session only); the page field comes pre-filled with the current page while reading; entries can be edited inline (Escape cancels without closing); Ctrl+Enter saves; "Recientes / Por página" order; saving highlights the new entry instead of a toast; edit/delete toasts appear at the bottom; edit/delete icons are always visible on touch screens. On mobile a "Notas y citas" button in the sheet opens that panel on top; Escape or ✕ goes back to the sheet.

Undecided (don't invent):
- What an admin can do beyond users, special dates and collections (for example publishing books: screen not designed yet).
- The full set of screens.
- What a reservation stores (who, when, whether it can be cancelled, notes) and whether there's a "bought/delivered" state.
- What happens when Angela edits a book someone has already reserved (editing is allowed for now, nobody is told).

## Brand Commitments

- Name: not decided yet ("proyecto angela" is the working name of the folder).
- No logo yet; one will be made later.
- Spanish only.
- The floating side menu (open by default, ~12px inset) is a binding decision by the user.

## Evidence on Hand

No book catalog yet (the app is delivered empty; Angela publishes everything). Decorative cover images (Supabase bucket `decoracion`, originals kept locally in `portadas-decoracion/`, not in git) were supplied by the user and are used as decoration only. Don't make up books, people or content as if they were real.

## Product Principles

1. **The surprise is sacred.** No screen, state or message should reveal to Angela what has been reserved for her.
2. **One gift, one reservation.** The system prevents duplicates without depending on people coordinating among themselves.
3. **It's Angela's space.** It should feel like her personal book collection, not a store or a generic form.
4. **Simple for anyone in the family.** Reserving a book should be obvious on the first try, on a phone or a computer, whatever someone's age or skill.
