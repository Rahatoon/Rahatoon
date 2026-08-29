# Wallpapers

The files here are generated stand-ins, produced by `npm run wallpapers`.
They are abstract gradients in the Big Sur palette, not Apple's artwork.

To use the real Big Sur set, replace each id below with three files and
delete `scripts/generate-wallpapers.ts`:

    <id>.avif         2x, 5120 x 2880
    <id>@1x.avif      1x, 2560 x 1440
    thumb/<id>.avif   picker thumbnail, 400 x 225

Ids are defined in `content/manifest.ts`:

- `big-sur-day`
- `big-sur-dusk`
- `big-sur-night`
- `graphic-flow`
- `graphic-ember`
- `graphic-tide`

Wallpapers shipped with macOS are Apple's work. If you replace these,
keep them out of version control or confirm you have the right to
redistribute them.
