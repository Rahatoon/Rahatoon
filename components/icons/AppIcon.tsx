"use client";

import { useId } from "react";
import type { Folder } from "@/lib/schema";

/**
 * Dock and home screen icons.
 *
 * These follow the Big Sur and iOS icon *language* rather than any Apple
 * artwork: a squircle tile, a saturated top-lit gradient, a bold white symbol,
 * a hairline of light along the top edge, and a soft ground shadow. Every
 * symbol is drawn here from scratch on a 100 unit grid. No SF Symbols, no
 * Apple icon files, nothing traced.
 *
 * The tile is a real superellipse (|x/r|^5 + |y/r|^5 = 1) sampled at 72 points,
 * not a CSS border radius. That is what gives the corner its continuous
 * curvature instead of the abrupt straight-to-arc join a rounded rectangle has.
 */
const SQUIRCLE = "M100.0 50.0L99.9 68.8L99.7 74.8L99.3 79.1L98.8 82.6L98.1 85.4L97.2 87.9L96.2 90.0L94.9 91.9L93.5 93.5L91.9 94.9L90.0 96.2L87.9 97.2L85.4 98.1L82.6 98.8L79.1 99.3L74.8 99.7L68.8 99.9L50.0 100.0L31.2 99.9L25.2 99.7L20.9 99.3L17.4 98.8L14.6 98.1L12.1 97.2L10.0 96.2L8.1 94.9L6.5 93.5L5.1 91.9L3.8 90.0L2.8 87.9L1.9 85.4L1.2 82.6L0.7 79.1L0.3 74.8L0.1 68.8L0.0 50.0L0.1 31.2L0.3 25.2L0.7 20.9L1.2 17.4L1.9 14.6L2.8 12.1L3.8 10.0L5.1 8.1L6.5 6.5L8.1 5.1L10.0 3.8L12.1 2.8L14.6 1.9L17.4 1.2L20.9 0.7L25.2 0.3L31.2 0.1L50.0 0.0L68.8 0.1L74.8 0.3L79.1 0.7L82.6 1.2L85.4 1.9L87.9 2.8L90.0 3.8L91.9 5.1L93.5 6.5L94.9 8.1L96.2 10.0L97.2 12.1L98.1 14.6L98.8 17.4L99.3 20.9L99.7 25.2L99.9 31.2Z";

export type AppIconName =
  | "finder"
  | "case-studies"
  | "notes"
  | "time-machine"
  | "terminal"
  | "mail"
  | "instagram"
  | "linkedin"
  | "github"
  | "trash"
  | "folder";

/** Tile gradients, top to bottom. Chosen here, not sampled from any product. */
const TILES: Record<AppIconName, [string, string]> = {
  finder: ["#6FC8FF", "#1668D8"],
  "case-studies": ["#FFC978", "#E77F22"],
  notes: ["#FFE07A", "#F0B008"],
  "time-machine": ["#6FE3C4", "#0F8A76"],
  terminal: ["#555E69", "#212630"],
  mail: ["#79D0FF", "#0F6FD6"],
  // The three outbound links share one muted slate, so they read as a group
  // that leaves the site rather than as three more apps.
  instagram: ["#828C9E", "#414A59"],
  linkedin: ["#828C9E", "#414A59"],
  github: ["#828C9E", "#414A59"],
  // Trash is glass in macOS, visibly not an app. Kept that way here.
  trash: ["rgba(232,238,248,0.58)", "rgba(150,166,190,0.42)"],
  folder: ["#A8C4E8", "#4E7AAE"],
};

/**
 * Folders get their own hue so a home screen of six of them is scannable at a
 * glance instead of six identical tiles. Keyed by folder id from lib/schema.
 */
export const FOLDER_TONES: Record<Folder, [string, string]> = {
  immersive: ["#B79BFF", "#6A43D6"],
  coding: ["#7FE08A", "#1E9A4E"],
  "graphic-design": ["#FFA08A", "#DD4F38"],
  fashion: ["#FF9CC9", "#D4407B"],
  experiments: ["#FFD166", "#DC8A00"],
  events: ["#7BD8F0", "#0E86AE"],
  concepts: ["#A8C4E8", "#4E7AAE"],
};

type Props = {
  name: AppIconName;
  /** Overrides the tile gradient. Used by folders to carry their own hue. */
  tone?: [string, string];
  size?: number;
  className?: string;
};

export function AppIcon({ name, tone, size = 50, className }: Props) {
  // Gradient ids have to be unique per instance: a dock holds ten of these in
  // one document, and duplicate ids would all resolve to whichever rendered last.
  const uid = useId().replace(/:/g, "");
  const [from, to] = tone ?? TILES[name];
  const glass = name === "trash";

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      focusable={false}
      style={{
        filter:
          "drop-shadow(0 1px 1px rgba(0,0,0,0.16)) drop-shadow(0 3px 6px rgba(0,0,0,0.20))",
      }}
    >
      <defs>
        <linearGradient id={`${uid}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        {/* Light falling from above, strongest at the very top edge. */}
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.34" stopColor="#fff" stopOpacity="0.09" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}c`}>
          <path d={SQUIRCLE} />
        </clipPath>
      </defs>

      <path d={SQUIRCLE} fill={`url(#${uid}t)`} />
      <path d={SQUIRCLE} fill={`url(#${uid}g)`} clipPath={`url(#${uid}c)`} />

      <g clipPath={`url(#${uid}c)`}>
        <Symbol name={name} />
      </g>

      {/* Hairline rim, brighter along the top where the light lands. */}
      <path
        d={SQUIRCLE}
        fill="none"
        stroke={glass ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.30)"}
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Ink colour for shapes punched out of a white symbol, e.g. ruled lines. */
const INK = "rgba(22,28,40,0.30)";
const PAPER = "rgba(255,255,255,0.96)";

function Symbol({ name }: { name: AppIconName }) {
  const stroke = {
    fill: "none",
    stroke: "#fff",
    strokeWidth: 6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    // A square face split down the middle, the same mark the menu bar uses.
    case "finder":
      return (
        <>
          <rect x="25" y="24" width="50" height="52" rx="14" {...stroke} />
          <path d="M50 24v52" {...stroke} strokeWidth="5" />
          <path d="M37 41v9M63 41v9" {...stroke} strokeWidth="6.5" />
          <path d="M36 62c4 3.4 9 4.8 14 4.8s10-1.4 14-4.8" {...stroke} />
        </>
      );

    case "case-studies":
      return (
        <>
          {/* Two sheets behind, fanned, then the front one. */}
          <rect x="24" y="24" width="42" height="52" rx="5" fill="rgba(255,255,255,0.42)" />
          <rect x="30" y="20" width="42" height="52" rx="5" fill="rgba(255,255,255,0.66)" />
          <path
            d="M36 26h22l14 14v34a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V30a4 4 0 0 1 4-4Z"
            fill={PAPER}
          />
          <path d="M58 26l14 14H62a4 4 0 0 1-4-4Z" fill="rgba(22,28,40,0.22)" />
          <path
            d="M40 54h24M40 64h15"
            fill="none"
            stroke={INK}
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </>
      );

    case "notes":
      return (
        <>
          <rect x="26" y="20" width="48" height="60" rx="8" fill={PAPER} />
          <path d="M26 28a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v6H26Z" fill="rgba(22,28,40,0.22)" />
          <path
            d="M36 46h28M36 57h28M36 68h17"
            fill="none"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      );

    // A clock inside an orbit: the version you are looking at, and the arc of
    // the ones behind it.
    case "time-machine":
      return (
        <>
          <path
            d="M24 44a29 29 0 0 1 52 0"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M17 39l7.6 5.4 7.4-6" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="55" r="23" {...stroke} />
          <path d="M50 40v15l11 6.5" {...stroke} />
        </>
      );

    case "terminal":
      return (
        <>
          <rect x="22" y="26" width="56" height="48" rx="8" fill="rgba(10,14,20,0.42)" />
          <path d="M34 44l10 8-10 8M50 60h14" {...stroke} strokeWidth="6" />
        </>
      );

    case "mail":
      return (
        <>
          <rect x="20" y="30" width="60" height="42" rx="8" fill={PAPER} />
          <path
            d="M23 35l27 20 27-20"
            fill="none"
            stroke={INK}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );

    case "trash":
      return (
        <>
          <path d="M30 32h40M43 32v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" {...stroke} strokeWidth="5.5" />
          <path
            d="M35 36l3 38a6 6 0 0 0 6 5.4h12a6 6 0 0 0 6-5.4l3-38Z"
            fill="rgba(255,255,255,0.30)"
            stroke="#fff"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M45 46v24M55 46v24"
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      );

    case "folder":
      return (
        <>
          <path
            d="M18 34a7 7 0 0 1 7-7h15a7 7 0 0 1 5 2.1l5.5 5.6H75a7 7 0 0 1 7 7V69a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7Z"
            fill="rgba(255,255,255,0.72)"
          />
          <path
            d="M18 44h64v25a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7Z"
            fill={PAPER}
          />
        </>
      );

    case "instagram":
      return (
        <>
          <rect x="25" y="25" width="50" height="50" rx="15" {...stroke} />
          <circle cx="50" cy="50" r="12.5" {...stroke} />
          <circle cx="66" cy="34" r="3.6" fill="#fff" />
        </>
      );

    case "linkedin":
      return (
        <>
          <rect x="24" y="24" width="52" height="52" rx="11" fill={PAPER} />
          <circle cx="37" cy="37.5" r="4.8" fill="rgba(22,28,40,0.45)" />
          <rect x="32.4" y="45" width="9.2" height="23" rx="2" fill="rgba(22,28,40,0.45)" />
          <path
            d="M48 68V45h8.6v3.4c2.3-2.7 5.6-4.2 9.2-4.2 6.6 0 11.2 4.6 11.2 11.8V68h-9V57.2c0-3.9-2-6.2-5.2-6.2s-5.8 2.5-5.8 6.6V68Z"
            fill="rgba(22,28,40,0.45)"
          />
        </>
      );

    case "github":
      // The existing 24 unit mark, scaled up and thickened for the tile.
      return (
        <g transform="translate(15.5 15.5) scale(2.875)">
          <path
            d="M9.2 20.4v-2.6c-3 .6-3.8-1.3-3.8-1.3-.5-1.2-1.2-1.6-1.2-1.6-1-.7.07-.68.07-.68 1.1.08 1.7 1.14 1.7 1.14 1 1.7 2.6 1.2 3.2.92.1-.72.4-1.2.7-1.5-2.4-.27-5-1.2-5-5.36a4.2 4.2 0 011.1-2.9 3.9 3.9 0 01.1-2.87s.9-.3 3 1.1a10.3 10.3 0 015.5 0c2.1-1.4 3-1.1 3-1.1a3.9 3.9 0 01.1 2.87 4.2 4.2 0 011.1 2.9c0 4.17-2.6 5.08-5 5.35.4.35.8 1.03.8 2.08v3.1"
            fill="none"
            stroke="#fff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}
