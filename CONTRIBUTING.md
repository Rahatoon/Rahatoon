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
folder: "immersive"         # immersive | coding | graphic-design | fashion | experiments | events | concepts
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
gallery: []                 # each item may set aspect, span: 2, and poster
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

- `content/notes/*.mdx` are the Notes app's notes, one file each. `title` and
  `order` are required; `order` decides the list, so renaming a file cannot
  reshuffle it.
- `content/certificates/certificates.json` drives the Certificates app, zod
  validated at build time with duplicate ids rejected.
- `content/site.config.ts` holds the name, the identity line, the dock's
  contents and order, and the Apple attribution.
- `content/cv.json` drives `/cv`, and is zod validated too.
- `content/links.ts` holds the social links. Each entry declares the host its
  icon promises, and the build fails if a link ever points somewhere else.

`node scripts/check-credits.mjs` asserts the Apple attribution appears, in the
spec's exact wording, everywhere it is required.

## The placeholder content, and replacing it

**Every project's copy is currently lorem ipsum, and every image is a generated
placeholder plate.** None of it is real. It is there so the interface can be
reviewed end to end before the writing is done, and it is meant to be thrown
away, not edited around.

To replace a project, open its `.mdx` and rewrite it. The frontmatter fields
and headings are already the right ones, so it is a matter of replacing the
lorem with the truth. Alt text currently reads "Placeholder image for X", which
is the fastest thing to grep for when auditing what is still fake:

```
grep -rn "Placeholder image" content/projects
grep -rln "Lorem ipsum" content
```

`content/about.mdx` and `content/cv.json` are lorem too, including the email
and the social handles in the CV. `content/links.ts` still carries its own TODO
for the real handles.

`node scripts/generate-placeholders.mjs` redraws the plates in
`public/projects` from the covers and galleries named in the frontmatter. Once
real photography exists, drop it in at those same paths and delete the script
along with any plate it wrote. Nothing in the build depends on it.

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
