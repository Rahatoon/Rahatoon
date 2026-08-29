/* System preferences that the visitor controls in System Settings.
   Read and written only in the browser: nothing here may run during
   render (spec section 2, hard constraint 1). */

export const APPEARANCES = ["light", "dark", "auto"] as const;
export type Appearance = (typeof APPEARANCES)[number];

export const ACCENTS = [
  "blue",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "graphite",
] as const;
export type Accent = (typeof ACCENTS)[number];

export const DOCK_POSITIONS = ["left", "bottom", "right"] as const;
export type DockPosition = (typeof DOCK_POSITIONS)[number];

export type SystemPrefs = {
  appearance: Appearance;
  accent: Accent;
  wallpaper: string;
  dockPosition: DockPosition;
  dockSize: number;
  dockMagnification: boolean;
};

export const PREFS_STORAGE_KEY = "rahatoon.prefs";

/**
 * Inlined into the document head so the appearance is stamped on the
 * root element before first paint. Without this the page renders light,
 * then flips, which is the single most obvious tell that this is a web
 * page pretending to be an operating system.
 *
 * Every access is inside a try/catch: private browsing and blocked site
 * data make localStorage throw rather than return null.
 */
export const prefsBootstrapScript = `
(function () {
  try {
    var raw = localStorage.getItem(${JSON.stringify(PREFS_STORAGE_KEY)});
    var prefs = raw ? JSON.parse(raw) : {};
    var appearance = prefs.appearance || "auto";
    var resolved = appearance === "auto"
      ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : appearance;
    document.documentElement.setAttribute("data-appearance", resolved);
    document.documentElement.setAttribute("data-accent", prefs.accent || "blue");
  } catch (error) {
    document.documentElement.setAttribute("data-accent", "blue");
  }
})();
`.trim();
