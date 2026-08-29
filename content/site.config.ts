/**
 * Everything about the site that is a choice rather than a mechanism.
 *
 * The spec's rule is that nothing a visitor sees is hardcoded in a component,
 * so this is where the name, the identity line, the dock's contents and its
 * order live. Changing the dock means editing DOCK_ORDER, not the Dock.
 */
import { CONTACT_EMAIL, SOCIAL_LINKS } from "./links";

export const SITE = {
  /** The portfolio's name, and the name in the menu bar. */
  name: "Rahatoon",
  owner: "Raha Khodabakhshi",
  /** Never "student" here. She is a designer who is also studying. */
  title: "Experience and Immersive Environments Designer",
  location: "Amsterdam, Netherlands",
  languages: ["English", "Dutch", "Farsi"],
  studies: "Communication and Multimedia Design, Hogeschool van Amsterdam",
  role: "Project Coordinator at SESI",
  email: CONTACT_EMAIL,
  socials: SOCIAL_LINKS,
} as const;

/**
 * The Apple attribution, kept in one place so the three copies the spec asks
 * for (Notes, About This Mac, CREDITS.md) cannot drift apart. CREDITS.md is a
 * file rather than an import, so it is checked by scripts/check-credits.mjs.
 */
export const APPLE_ATTRIBUTION =
  "Interface icons, typography and wallpapers are the work of Apple Inc., " +
  "recreated in Figma for this project. They are used here as a design homage " +
  "and are not my own work. Apple, macOS, iPadOS, iOS and Finder are " +
  "trademarks of Apple Inc.";

/** Dock contents and order. A "divider" is a separator, not an app. */
export const DOCK_ORDER = [
  "finder",
  "case-studies",
  "notes",
  "calendar",
  "certificates",
  "time-machine",
  "terminal",
  "mail",
  "settings",
  "divider",
  ...SOCIAL_LINKS.map((link) => link.id),
  "divider",
  "trash",
] as const;

export type DockEntryId = (typeof DOCK_ORDER)[number];
