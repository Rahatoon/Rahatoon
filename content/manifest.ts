import type { FolderMeta, Wallpaper } from "@/lib/schema";

/* ==================================================================
   The manifest.

   Adding a project is two edits and nothing else: drop an MDX file in
   content/projects, then add its slug to `projectOrder` below. No
   component is ever touched. A slug listed here with no matching file,
   or a file with no listing, fails the build.
   ================================================================== */

export const projectOrder = [
  // immersive
  "fana",
  "innergroove",
  "ai-visual-performance",
  "immersive-mindfulness",
  // coding
  "nakba-commemoration",
  "persian-fluid-canvas",
  "craft-atlas",
  "expo-floor-map",
  "rahatoon-portfolio",
  // graphic-design
  "sesi-rebrand",
  "student-communities-brochure",
  "make-and-learn-pitch",
  "event-campaigns",
  // fashion
  "political-catwalk",
  "festival-costume-work",
  "agency-work",
  // experiments
  "kinetic-pixel-wall",
  "flip-panel-wall",
  "cnc-vinyl-records",
  "projection-mapping",
  // events
  "make-and-learn",
  "mindful-movements",
  "nakba-day-event",
  // concepts
  "polarised-sphere",
  "rotating-disc-room",
  "sodium-lamp-reveal",
] as const;

/** One colour per category, so the seven read apart at a glance. */
export const folders: FolderMeta[] = [
  {
    id: "immersive",
    label: "Immersive & Interactive",
    shortLabel: "Immersive",
    description: "Installations and environments you walk into rather than look at.",
    colorVar: "--folder-immersive",
    icon: "/icons/folder-indigo.svg",
    order: 1,
  },
  {
    id: "coding",
    label: "Creative Coding & Web",
    shortLabel: "Coding",
    description: "Sites, tools and generative work built in the browser.",
    colorVar: "--folder-coding",
    icon: "/icons/folder-blue.svg",
    order: 2,
  },
  {
    id: "graphic-design",
    label: "Graphic Design",
    shortLabel: "Graphic Design",
    description: "Identity systems, print and campaign work.",
    colorVar: "--folder-graphic-design",
    icon: "/icons/folder-orange.svg",
    order: 3,
  },
  {
    id: "fashion",
    label: "Fashion & Costume",
    shortLabel: "Fashion",
    description: "Garments and costume, and what they argue for.",
    colorVar: "--folder-fashion",
    icon: "/icons/folder-pink.svg",
    order: 4,
  },
  {
    id: "experiments",
    label: "Experiments & DIY",
    shortLabel: "Experiments",
    description: "Mechanisms, materials and things built to find out.",
    colorVar: "--folder-experiments",
    icon: "/icons/folder-green.svg",
    order: 5,
  },
  {
    id: "events",
    label: "Workshops & Events",
    shortLabel: "Events",
    description: "Programmes run with people in a room.",
    colorVar: "--folder-events",
    icon: "/icons/folder-yellow.svg",
    order: 6,
  },
  {
    id: "concepts",
    label: "Concepts & Unbuilt",
    shortLabel: "Concepts",
    description: "Ideas kept visible so the thinking is part of the record.",
    colorVar: "--folder-concepts",
    icon: "/icons/folder-grey.svg",
    order: 7,
  },
];

/* Wallpapers offered in System Settings. The files in /public/wallpaper
   are generated stand-ins: see public/wallpaper/README.md for how to
   replace them with the real Big Sur set. */
export const wallpapers: Wallpaper[] = [
  { id: "big-sur-day", label: "Big Sur, Day", src: "/wallpaper/big-sur-day.avif", src1x: "/wallpaper/big-sur-day@1x.avif", thumbnail: "/wallpaper/thumb/big-sur-day.avif", tone: "light" },
  { id: "big-sur-dusk", label: "Big Sur, Dusk", src: "/wallpaper/big-sur-dusk.avif", src1x: "/wallpaper/big-sur-dusk@1x.avif", thumbnail: "/wallpaper/thumb/big-sur-dusk.avif", tone: "light" },
  { id: "big-sur-night", label: "Big Sur, Night", src: "/wallpaper/big-sur-night.avif", src1x: "/wallpaper/big-sur-night@1x.avif", thumbnail: "/wallpaper/thumb/big-sur-night.avif", tone: "dark" },
  { id: "graphic-flow", label: "Flow", src: "/wallpaper/graphic-flow.avif", src1x: "/wallpaper/graphic-flow@1x.avif", thumbnail: "/wallpaper/thumb/graphic-flow.avif", tone: "light" },
  { id: "graphic-ember", label: "Ember", src: "/wallpaper/graphic-ember.avif", src1x: "/wallpaper/graphic-ember@1x.avif", thumbnail: "/wallpaper/thumb/graphic-ember.avif", tone: "dark" },
  { id: "graphic-tide", label: "Tide", src: "/wallpaper/graphic-tide.avif", src1x: "/wallpaper/graphic-tide@1x.avif", thumbnail: "/wallpaper/thumb/graphic-tide.avif", tone: "dark" },
];

/** Favourites shown above the folders in the Finder sidebar. */
export const finderFavourites = [
  { id: "all-work", label: "All Work", icon: "/icons/finder.svg" },
  { id: "recents", label: "Recents", icon: "/icons/file-text.svg" },
  { id: "awarded", label: "Awarded", icon: "/icons/certificates.svg" },
  { id: "certificates", label: "Certificates", icon: "/icons/certificates.svg" },
] as const;
