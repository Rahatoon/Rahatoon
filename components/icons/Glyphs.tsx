/**
 * Every glyph here is drawn from scratch. No Apple artwork, no SF Symbols, and
 * nothing traced from an Apple asset. Each is a plain SVG path on a 24 unit
 * grid unless noted, inheriting currentColor so the chrome can tint it.
 */

type GlyphProps = {
  className?: string;
  size?: number;
};

function svgProps({ className, size = 16 }: GlyphProps) {
  return {
    className,
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false as const,
  };
}

/**
 * Raha's mark, and the menu bar's leftmost glyph. A Persian rosette: an
 * eight-point star built from two squares, inside a ring. This stands in for
 * the apple-equivalent position in the menu bar.
 */
export function Rosette({ className, size = 16 }: GlyphProps) {
  // Solid rather than stroked: at 14px in the menu bar, outline strokes render
  // under a pixel wide and collapse into a smudge. An eight-point star with a
  // punched centre stays crisp at any size.
  const star = Array.from({ length: 16 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 8;
    const r = k % 2 === 0 ? 11 : 4.9;
    return `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable={false}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d={`M ${star} Z M 12 8.6 A 3.4 3.4 0 1 0 12 15.4 A 3.4 3.4 0 1 0 12 8.6 Z`}
      />
    </svg>
  );
}

export function ChevronRight(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function ChevronDown(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M5 9l7 7 7-7" />
    </svg>
  );
}

export function Check(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4 12.5l5.2 5.2L20 6.8" />
    </svg>
  );
}

export function Search(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L21 21" />
    </svg>
  );
}

/** Sun, for the light side of the theme toggle. */
export function Sun(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="4.4" />
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k * Math.PI) / 4;
        const x1 = 12 + 7 * Math.cos(a);
        const y1 = 12 + 7 * Math.sin(a);
        const x2 = 12 + 9.6 * Math.cos(a);
        const y2 = 12 + 9.6 * Math.sin(a);
        return (
          <path
            key={k}
            d={`M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`}
          />
        );
      })}
    </svg>
  );
}

/** Crescent, for the dark side of the theme toggle. Also reads as Persian. */
export function Moon(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M20 14.2A8.4 8.4 0 019.8 4 8.4 8.4 0 1020 14.2z" />
    </svg>
  );
}

export function Wifi(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M3.5 9.2a13 13 0 0117 0" />
      <path d="M6.7 12.7a8.4 8.4 0 0110.6 0" />
      <path d="M9.9 16.2a3.9 3.9 0 014.2 0" />
      <circle cx="12" cy="19.3" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Battery, drawn as an outline with a fill level and a terminal nub. */
export function Battery({ level = 0.72, ...props }: GlyphProps & { level?: number }) {
  // The shell is 2..21, so the fill runs 3.2..19.8: 16.6 units at full charge.
  const inner = 16.6 * Math.min(Math.max(level, 0), 1);
  return (
    <svg {...svgProps(props)} viewBox="0 0 30 24">
      <rect x="2" y="7.5" width="19" height="9" rx="2.6" />
      <path d="M22.6 10.4c1.5.5 1.5 2.7 0 3.2z" fill="currentColor" stroke="none" />
      <rect
        x="3.2"
        y="9"
        width={inner.toFixed(2)}
        height="6"
        rx="1.4"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/** Finder equivalent: a split square, half light half dark. Not Apple's face. */
export function FinderGlyph({ className, size = 16 }: GlyphProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      focusable={false}
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M12 2.5v19" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M6.6 9.2v2.2M17.4 9.2v2.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7.6 16.4c1.4 1 3 1.4 4.4 1.4s3-.4 4.4-1.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function FolderGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M3 7.4a2 2 0 012-2h3.7a2 2 0 011.5.7l1.1 1.3H19a2 2 0 012 2v8.2a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    </svg>
  );
}

export function DocumentGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M6 3h7.5L19 8.5V21a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" />
      <path d="M13.3 3v5.7H19" />
    </svg>
  );
}

export function NotesGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="4" y="3" width="16" height="18" rx="2.2" />
      <path d="M8 8.5h8M8 12.5h8M8 16.5h5" />
    </svg>
  );
}

export function TerminalGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="2.5" y="4" width="19" height="16" rx="2.4" />
      <path d="M6.5 9.5l3 2.6-3 2.6M12.5 15.4h5" />
    </svg>
  );
}

/** Time Machine equivalent: a clock with a rewind arrow, drawn fresh. */
export function TimeMachineGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 6.9V12l3.4 2.1" />
      <path d="M3.6 8.4l2.2-2.4 2.6 1.9" />
    </svg>
  );
}

export function MailGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.4" />
      <path d="M3.4 7l8.6 6 8.6-6" />
    </svg>
  );
}

export function TrashGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4.5 6.6h15" />
      <path d="M9.4 6.6V4.8a1.4 1.4 0 011.4-1.4h2.4a1.4 1.4 0 011.4 1.4v1.8" />
      <path d="M6.4 6.6l.9 12.4a1.7 1.7 0 001.7 1.6h6a1.7 1.7 0 001.7-1.6l.9-12.4" />
      <path d="M10.4 10.4v6.4M13.6 10.4v6.4" />
    </svg>
  );
}

export function InstagramGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3.4" />
      <path d="M7.5 10.6v6.2" />
      <circle cx="7.5" cy="7.6" r="1.15" fill="currentColor" stroke="none" />
      <path d="M11.4 16.8v-6.2M11.4 13.1a2.6 2.6 0 015.2 0v3.7" />
    </svg>
  );
}

export function GitHubGlyph(props: GlyphProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9.2 20.4v-2.6c-3 .6-3.8-1.3-3.8-1.3-.5-1.2-1.2-1.6-1.2-1.6-1-.7.07-.68.07-.68 1.1.08 1.7 1.14 1.7 1.14 1 1.7 2.6 1.2 3.2.92.1-.72.4-1.2.7-1.5-2.4-.27-5-1.2-5-5.36a4.2 4.2 0 011.1-2.9 3.9 3.9 0 01.1-2.87s.9-.3 3 1.1a10.3 10.3 0 015.5 0c2.1-1.4 3-1.1 3-1.1a3.9 3.9 0 01.1 2.87 4.2 4.2 0 011.1 2.9c0 4.17-2.6 5.08-5 5.35.4.35.8 1.03.8 2.08v3.1" />
    </svg>
  );
}
