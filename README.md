# Silva Rishock — Coming Soon

An animated "coming soon" landing page built with **Angular 18** (standalone
components). A warm cream stage, a sun that rises from the bottom of the screen
to its resting place behind the wordmark, a high-contrast serif headline
(italic "Silva" in ink, "Rishock" in terracotta), a scrolling marquee bar, an
email capture, and a footer.

## Run it

```bash
npm install
npm start
```

Then open http://localhost:4200 (it opens automatically).

## Build for production

```bash
npm run build
```

Output is written to `dist/silva-rishock`.

## What's animated

- **Rising sun** — a large radial-gradient circle eases up from below the
  viewport into the middle on load, then gently floats.
- **Marquee** — the top bar scrolls continuously.
- **Entrance reveal** — the eyebrow, headline, copy, form, and footer fade and
  rise in a staggered sequence.
- **Micro-interactions** — pulsing status dot, button hover, focus rings.
- Honors `prefers-reduced-motion`.

## Structure

```
src/
  index.html              # fonts + root
  main.ts                 # bootstrap
  styles.css              # tokens + globals
  app/
    app.component.ts       # email capture logic + marquee data
    app.component.html     # markup
    app.component.css      # layout + animations
```

## Notes

- The theme-switcher menu (Aurora / Editorial / Grid) and the close button from
  the reference were intentionally left out.
- Fonts (Playfair Display, JetBrains Mono, Inter) load from Google Fonts via a
  link in `index.html`.
- The "Notify me" form validates the email and shows a confirmation state; wire
  the `notify()` method in `app.component.ts` to your backend to persist signups.
