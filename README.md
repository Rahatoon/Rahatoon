# Rahatoon

The portfolio of **Raha Khodabakhshi**, Experience and Immersive Environments Designer.

The site is an operating system simulation. On desktop it is macOS Big Sur, on tablet iPadOS, on phone iOS. Not a loose metaphor: real window chrome, real dock behaviour, real Finder, real spring physics, a working clock and calendar.

---

## Status

**Phases 1 and 2 of 10 complete.** The content pipeline and the document routes are done. `/work/[slug]`, `/work`, `/certificates` and `/cv` are prerendered as static HTML, render fully with JavaScript disabled, and print cleanly. There is no operating system chrome yet; `/` still renders a plain index.

| Phase | | |
| --- | --- | --- |
| 1 | Scaffold | done |
| 2 | Static routes, `/work/[slug]`, `/certificates`, `/cv` | done |
| 3 | Desktop shell, wallpaper, menu bar, dock, desktop icons | next |
| 4 | Window system | |
| 5 | Finder, case study viewer, Get Info, Quick Look, Notes | |
| 6 | Calendar, Settings, Mail, Certificates, Terminal, About This Mac | |
| 7 | Time Machine | |
| 8 | iPad shell | |
| 9 | iPhone shell | |
| 10 | Polish, reduced motion, OG images, Lighthouse | |

---

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in RESEND_API_KEY and CONTACT_EMAIL
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Validates content, then builds. Invalid frontmatter fails the build. |
| `npm run validate` | Content validation on its own, with a warning report |
| `npm run typecheck` | TypeScript, strict, no emit |
| `npm run new:project` | Scaffolds one project MDX file |
| `npm run icons` | Regenerates the placeholder icon set |
| `npm run wallpapers` | Regenerates the placeholder wallpapers |
| `npm run media` | Fills any missing project media with placeholder tiles |

### Environment

Both variables are needed for the contact form to send. Without them the Mail app falls back to a plain `mailto:` link, which always works.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key, from <https://resend.com/api-keys> |
| `CONTACT_EMAIL` | Inbox the contact form delivers to |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the canonical URL from `site.config.ts`. |

---

## Adding a project

Two edits. Never a component.

```bash
npm run new:project -- mirror-room --folder immersive --title "Mirror Room"
```

1. Fill in `content/projects/mirror-room.mdx`.
2. Add `"mirror-room"` to `projectOrder` in `content/manifest.ts`.

Then drop media in `public/media/mirror-room/` and run `npm run validate`. A slug in the manifest with no file, or a file with no manifest line, fails the build in both directions.

## Where the content lives

```
content/
  projects/*.mdx              one file per project, frontmatter validated by zod
  notes/*.mdx                 the Notes app, minus the README
  about.mdx                   the Notes app README
  certificates/               certificates.json
  cv.json                     the /cv route and the CV download
  site.config.ts              name, email, socials, dock order, defaults
  manifest.ts                 project order, folders, wallpapers
```

Everything the visitor sees is editable from `content/` or from System Settings. If changing something requires editing a component, that is a bug in the architecture.

## Routes

| Route | What it is |
| --- | --- |
| `/` | The operating system shell. Phase 3 onwards. |
| `/work` | Every project, grouped by folder. |
| `/work/[slug]` | One case study: Get Info, the written body, the gallery and the iteration history. |
| `/certificates` | Certificates grouped by category, newest first. |
| `/cv` | The printable CV. |
| `/sitemap.xml`, `/robots.txt` | Generated from the manifest. |

Everything under `/work`, `/certificates` and `/cv` lives in the `(document)` route group. Nothing in that subtree ships a client component apart from the CV print button, so those pages work from a search result, with scripting off, and on paper. The URLs are unaffected by the group.

## Design tokens

`app/globals.css` carries every measurement, radius, blur and colour, sourced from the Big Sur UI Kit. Values marked `SEED` in that file are documented system metrics standing in until the matching Figma node is pulled; values marked `FIGMA` are confirmed. Components read tokens and never hardcode.

This is Big Sur, from 2020. Do not mix in values from later macOS releases and do not modernise anything.

## Constraints the code holds to

- No `localStorage` access during render. Browser APIs sit behind `useEffect` or a `typeof window` guard. The appearance bootstrap in `lib/prefs.ts` runs as an inline head script, wrapped in `try`/`catch`.
- No em dashes in user-facing copy, placeholder text included. Enforced by the schema for frontmatter and by `npm run validate` for MDX bodies.
- Content is data, not JSX.
- Every project has a real URL that works without JavaScript.

## Assets

Icons, wallpapers and project media in this repository are generated stand-ins. See [`docs/assets.md`](docs/assets.md) for what is real, what is a placeholder, and how to swap each one for the real thing. Attribution is in [`CREDITS.md`](CREDITS.md).
