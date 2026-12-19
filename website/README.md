# Falcro Groups website

Company site for Falcro Groups. Next.js (App Router) with static export, so it deploys to Vercel or any static host.

## Run
```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm test         # rules for the live example and the gold ribbon
```

## Editing content
All copy lives in `lib/content.ts`, except the live example's sample data, which is in `lib/demo.ts`.
Lines marked `CLIENT` need real details before launch.

## SEO configuration
Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://falcrogroups.com`) in your build environment, or update `DEFAULT_SITE_URL` in `lib/content.ts`, before running `npm run build` so canonical URLs, Open Graph tags, `sitemap.xml`, `robots.txt`, and JSON-LD point to the live domain.

**Adding a project:** put a screenshot in `public/work/` and add an entry to `projects` in `lib/content.ts`.
The "Selected projects" section then appears after the live example, and the hero's second button links to it.

Brand assets in `public/` were cut from the logo in the Notion workspace.
Colours are the tokens at the top of `app/globals.css`. Fonts: Plus Jakarta Sans (headings), Inter (text), JetBrains Mono (small labels).
