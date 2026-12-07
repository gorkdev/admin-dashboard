# Admin dashboard

A starter admin panel built with Next.js 16 and Tailwind CSS 4. Only the logo and one brand colour change per product. Everything else stays the same across products.

The first screen is **Today** (`/`):

- Today's takings against yesterday, as one line chart.
- A short list of jobs waiting for someone.
- The last 7 days, 30 days or 12 months as four figures.
- Recent payments, with a CSV export.

The other menu entries are placeholders until their screens are added.

## What is included

- **Collapsible sidebar.** The toggle sits at the left of the top bar. The sidebar animates between 248 px and 64 px, and the state is kept in a cookie, so the page renders at the right width on the first paint. When the sidebar is collapsed, icons show their name on hover and on keyboard focus.
- **Mobile menu.** Below 1024 px a hamburger in the top bar opens a full-width menu from the right.
- **Turkish and English.** The language is kept in the `lang` cookie and the dictionaries live in `src/lib/i18n.ts`. Numbers, money and dates are formatted per language: `18.420,50 TL` in Turkish, `18,420.50 TL` in English.
- **Light, dark and system themes.** The theme is kept in the `theme` cookie. Dark mode is its own token mapping, not an inverted light theme. All text and background pairs pass WCAG 2.2 AA.
- **Status tags.** Tags have a soft fill and a coloured dot: `tag-success`, `tag-warning`, `tag-danger`, `tag-info`, `tag-neutral`.
- **Loading state.** Actions that wait for the server, such as changing the period or the language, disable their control and show a spinner inside it. The control keeps its size while it waits.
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
3. **Data.** Replace `src/lib/demo-data.ts` with real queries. The screens depend only on the shapes in that file.
4. **User.** Replace the demo operator in `src/app/(panel)/layout.tsx` with the signed-in user from your auth.

## Structure

```
src/app/(panel)/        screens inside the shell (sidebar and top bar)
src/app/not-found.tsx   404
src/app/cevrimdisi/     offline page used by the service worker
src/components/         shell, chart, period switch, preference menu
src/lib/                preferences, dictionaries, formatting, demo data
public/sw.js            service worker
```

## Credits

- Fonts: [Geist and Geist Mono](https://vercel.com/font), SIL Open Font License 1.1, loaded with `next/font`.
- Icons: [Lucide](https://lucide.dev), ISC License.
