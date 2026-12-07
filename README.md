# Admin dashboard

A starter admin panel built with Next.js 16 and Tailwind CSS 4. Only the logo and one brand colour change per product. Everything else stays the same across products.

## Screens

- **Today** (`/`): today's takings against yesterday as one line chart, the jobs waiting for someone, the last 7 days, 30 days or 12 months as four figures, and recent payments.
- **Users** (`/kullanicilar`): search, role and organisation filters, status tabs with counts. A row opens a side panel with the user's details and recent activity. From there the operator approves, suspends or reactivates the user, or tests the panel as that user. New users are invited from a form (`?davet=1`).
- **Organisations** (`/kurumlar`): plan, user count and contract end, with links to the organisation's users, payments and invoices.
- **Payments** (`/tahsilatlar`): status tabs, organisation filter and a CSV export that keeps the filters. A pending bank transfer shows the code the payer must write in the transfer note.
- **Invoices** (`/faturalar`): net, VAT, total and due date, with overdue invoices in their own tab.
- **Activity log** (`/islem-kaydi`): who did what, when, and from which IP address, filtered by type.
- **Settings** (`/ayarlar`): profile, two-step verification and active sessions, notifications, theme and language.
- **Sign-in** (`/giris`): no field gets focus on load, the password can be shown, and errors appear under the form.
- **Search** (`/arama`): users, organisations and payments in one page, each result opening its record.

## Demo sign-in and data

The sign-in accepts any valid email with a password of 8 or more characters, and keeps a demo cookie for 8 hours. **Replace `src/lib/session.ts` and the `login` action in `src/lib/actions.ts` with your real authentication before you put this anywhere public.**

The records are generated from a fixed seed in `src/lib/demo/store.ts`: 248 users, 36 organisations, 320 payments, 180 invoices and 260 activity entries. Changes made in the panel live in memory until the server restarts. Names are made up, emails use `example.com` and IP addresses come from the documentation ranges.

## Test mode

The operator can open the panel as any user who is not an admin. A strip at the top says whose panel is shown and that nothing is saved. In this demo every write action checks for test mode and refuses it. With a real database, run each request in a transaction and roll it back, and keep e-mail, queues, file writes and paid API calls switched off. Only entering and leaving test mode is logged.

## What is included

- **Collapsible sidebar.** The toggle sits at the left of the top bar. The sidebar animates between 248 px and 64 px, and the state is kept in a cookie, so the page renders at the right width on the first paint. When the sidebar is collapsed, icons show their name on hover and on keyboard focus.
- **Mobile menu.** Below 1024 px a hamburger in the top bar opens a full-width menu from the right.
- **Turkish and English.** The language is kept in the `lang` cookie and the dictionaries live in `src/lib/i18n.ts`. Numbers, money and dates are formatted per language: `18.420,50 TL` in Turkish, `18,420.50 TL` in English.
- **Light, dark and system themes.** The theme is kept in the `theme` cookie. Dark mode is its own token mapping, not an inverted light theme. All text and background pairs pass WCAG 2.2 AA.
- **Status tags.** Tags have a soft fill and a coloured dot: `tag-success`, `tag-warning`, `tag-danger`, `tag-info`, `tag-neutral`.
- **Loading state.** Actions that wait for the server, such as saving, suspending a user or changing the language, disable their control and show a spinner inside it. The control keeps its size while it waits.
- **Long lists.** Lists load 20 rows at a time and fetch the next page as you scroll, with skeleton rows of the same height. Going back from a record restores the list and the scroll position from a short client cache. Filters, tabs and the open record live in the URL, so a link opens the same view.
- **Records by code.** A record opens with `?kayit=kul-9v7npm`. Codes are public, random and case-insensitive. Database ids never appear in a URL.
- **Not indexed.** Every response carries `X-Robots-Tag: noindex, nofollow`, and every page has a robots meta tag. Nothing is blocked in `robots.txt`, so crawlers can still see the `noindex`.
- **404 page.** The server returns a 404 status with the page HTML in the user's language.
- **PWA.**
  - A manifest with a maskable icon.
  - A service worker that caches only static build files and an offline page. Pages and API responses are never cached.
  - A reload prompt when a new version is installed.
- **Turkish URLs.** Paths are in Turkish (`/kullanicilar`, `/islem-kaydi`, `?donem=30-gun`), and records are addressed by public codes, never database ids.

## Start

```bash
npm install
npm run dev
```

To build and run for production:

```bash
npm run build
npm start
```

## Make it yours

1. **Brand colour.** Set `--brand-light` and `--brand-dark` in `src/app/globals.css`. Use OKLCH, and keep white text on the light value at 4.5:1 contrast or more.
2. **Name and logo.** Set `product` in both dictionaries in `src/lib/i18n.ts`. Replace the logo in `src/components/logo.tsx` and the icons in `public/icons/` and `src/app/icon.svg`.
3. **Data.** Replace `src/lib/demo/queries.ts` with real queries. The screens depend only on the types in `src/lib/demo/store.ts` and `ListPage` in `src/lib/lists.ts`.
4. **Auth.** Replace `src/lib/session.ts` and the actions in `src/lib/actions.ts`. Keep the `guard()` check on every write.

## Structure

```
src/app/(panel)/        screens inside the shell (sidebar and top bar)
src/app/giris/          sign-in
src/app/api/liste/      next pages for the long lists
src/app/not-found.tsx   404
src/app/cevrimdisi/     offline page used by the service worker
src/components/         shell, chart, period switch, preference menu
src/components/list/    list, toolbar, infinite paging, record param
src/components/screens/ one client component per screen
src/components/ui/      tag, side panel, confirm dialog, toast, buttons
src/lib/                preferences, dictionaries, formatting, session, actions
src/lib/demo/           generated records and queries
public/sw.js            service worker
```

## License

MIT. See `LICENSE`.

## Credits

- Fonts: [Geist and Geist Mono](https://vercel.com/font), SIL Open Font License 1.1, loaded with `next/font`.
- Icons: [Lucide](https://lucide.dev), ISC License.
