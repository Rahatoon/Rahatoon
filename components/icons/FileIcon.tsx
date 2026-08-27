"use client";

import { useId } from "react";

/**
 * Document and folder icons, for the desktop and Finder.
 *
 * These are a different family from the dock's app tiles, and the Big Sur kit
 * keeps them separate too: `#03 Tools/#01 Files/*` are 60px file icons, while
 * `#03 Tools/#02 Program/*` are 100px app tiles. A file is not an app, and
 * dressing every project as a squircle made the desktop read as a launcher.
 *
 * The kit ships these as bitmaps, so the shapes here are drawn from scratch in
 * the same language: a portrait page with a folded top corner, and a flat
 * two-tone folder with a tab. Both are tinted by the project's folder, which is
 * this project's own addition, so the desktop is colour-coded by category.
 */

type Props = {
  kind: "document" | "folder";
  /** Light and dark stop of the category hue, from FOLDER_TONES. */
  tone?: [string, string];
  size?: number;
  className?: string;
};

const DEFAULT_TONE: [string, string] = ["#A8C4E8", "#4E7AAE"];

export function FileIcon({ kind, tone, size = 48, className }: Props) {
  const uid = useId().replace(/:/g, "");
  const [light, dark] = tone ?? DEFAULT_TONE;

  if (kind === "folder") {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 100 100"
        aria-hidden
        focusable={false}
        style={{ filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.18))" }}
      >
        <defs>
          <linearGradient id={`${uid}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
          <linearGradient id={`${uid}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light} stopOpacity="0.95" />
            <stop offset="1" stopColor={dark} stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* Back panel with the tab, then the front panel over it. The 2px step
            between them is the whole reason a folder reads as a folder. */}
        <path
          d="M6 27a6 6 0 0 1 6-6h24a6 6 0 0 1 4.3 1.8L46 28h42a6 6 0 0 1 6 6v39a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6Z"
          fill={`url(#${uid}b)`}
        />
        <path
          d="M6 38a6 6 0 0 1 6-6h76a6 6 0 0 1 6 6v35a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6Z"
          fill={`url(#${uid}f)`}
        />
        {/* Light along the front panel's top edge, as the kit's folder has. */}
        <path
          d="M12 32h76a6 6 0 0 1 6 6v2H6v-2a6 6 0 0 1 6-6Z"
          fill="#fff"
          opacity="0.28"
        />
      </svg>
    );
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      focusable={false}
      style={{ filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.16))" }}
    >
      {/* A portrait page, not a square tile: the kit's file icons are 47 x 60. */}
      <path
        d="M23 6h37l17 17v71a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"
        fill="#ffffff"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="1.5"
      />
      {/* The folded corner, drawn as a lit triangle over a shadowed one. */}
      <path d="M60 6l17 17H63a3 3 0 0 1-3-3Z" fill="rgba(0,0,0,0.10)" />
      <path d="M60 6l17 17H63a3 3 0 0 1-3-3Z" fill={light} opacity="0.55" />
      {/* Ruled lines, and a category bar along the foot. */}
      <g stroke="rgba(22,28,40,0.22)" strokeWidth="3.2" strokeLinecap="round">
        <path d="M30 40h40M30 50h40M30 60h40M30 70h24" />
      </g>
      <rect x="20" y="83" width="57" height="8" fill={dark} opacity="0.9" />
      <path d="M20 83h57v3H20Z" fill="#fff" opacity="0.25" />
    </svg>
  );
}
