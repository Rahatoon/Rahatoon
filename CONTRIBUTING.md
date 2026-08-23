# Working on Rahatoon

For the interface itself (system metrics, colour tokens, what is matched to
the Big Sur and iOS 16 language and what is original), see
[docs/design-system.md](docs/design-system.md).

## Adding a project

Create one file: `content/projects/<slug>.mdx`. That is the whole job. The
manifest reads the folder, so there is no index to update and no component to
touch.

The frontmatter is validated with zod at build time. An invalid or missing
field fails the build with the file name and the exact problem, rather than
rendering something broken.

```
---
slug: "my-project"          # must match the filename
title: "My Project"
subtitle: "One line, shown under the icon"
folder: "immersive"         # immersive | coding | brand | fashion | experiments | concepts
secondaryFolders: ["concepts"]   # optional, for work that belongs in two places
isHero: true                # shows on the desktop itself
year: 2026
yearEnd: 2027               # optional
status: "exhibited"         # shipped | exhibited | concept | ongoing

role: "What you did, in the credits sense"
team: "Solo, or 3 people, I led X"
contribution: "What YOU did, stated explicitly"
duration: "16 weeks"
context: "Minor Immersive Environments, HvA"
tools: ["TouchDesigner", "Python"]
client: "Optional"
collaborators: ["Optional"]

outcomes:
  - "Exhibited at X"
links:
  - label: "Live site"
    url: "https://example.com"

cover:
  src: "/projects/my-project/cover.jpg"
  alt: "A real description. Never empty, never the word image."
gallery: []
iterations:
  - label: "v1, what it was"
    date: "2026 Q1"
    note: "What changed and why."
    outcome: "kept"        # kept | abandoned | rebuilt
---

## The brief
## Research
## What I tried that did not work
## What I built
## How it works
## Result
## What I would do differently
```

Drop images at the paths named in `cover` and `gallery`, under `public/`.
Until a file exists the site renders a labelled placeholder carrying the alt
text, so nothing looks broken while the content is still being written.

`iterations` drives Time Machine. Leaving it empty is fine: the project still
opens and shows an empty state, because "no process recorded yet" is itself
worth seeing.

## Other content

- `content/about.mdx` is the Notes app.
- `content/cv.json` drives `/cv`, and is zod validated too.
- `content/links.ts` holds the social links. Each entry declares the host its
  icon promises, and the build fails if a link ever points somewhere else.

## Regenerating the wallpaper

`node scripts/generate-wallpaper.mjs` rebuilds both wallpapers from the
gradients in that script. It takes a few seconds and only needs running if the
palette changes.

## Checks

```
npm run dev      # local development
npm run build    # also runs the content validation and type checking
npx eslint .
```
