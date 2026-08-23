"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  FinderGlyph,
  GitHubGlyph,
  InstagramGlyph,
  LinkedInGlyph,
  MailGlyph,
  NotesGlyph,
  DocumentGlyph,
  TerminalGlyph,
  TimeMachineGlyph,
  TrashGlyph,
} from "@/components/icons/Glyphs";
import { SOCIAL_LINKS, CONTACT_EMAIL } from "@/content/links";
import { dockMagnification } from "@/lib/physics";

/**
 * Dock tile at rest, measured off the Big Sur UI Kit: `#03 Tools/Dock/Panel`
 * is 806 x 72 holding eight 50 x 59 `Program` instances, the first at x=10 and
 * each 62px apart, so 50px tiles separated by 12px. Mirrored by `--dock-tile`
 * in globals.css, which cannot hold it as a number for the maths below.
 */
const BASE_SIZE = 50;
const { maxScale, neighbours } = dockMagnification;

export type DockAppId =
  | "finder"
  | "case-studies"
  | "notes"
  | "time-machine"
  | "terminal"
  | "trash";

type DockEntry =
  | { kind: "separator" }
  | {
      kind: "app";
      id: DockAppId;
      label: string;
      Glyph: (props: { size?: number; className?: string }) => React.ReactElement;
    }
  | {
      kind: "link";
      id: string;
      label: string;
      href: string;
      external?: boolean;
      Glyph: (props: { size?: number; className?: string }) => React.ReactElement;
    };

const SOCIAL_GLYPHS = {
  instagram: InstagramGlyph,
  linkedin: LinkedInGlyph,
  github: GitHubGlyph,
} as const;

const ENTRIES: DockEntry[] = [
  { kind: "app", id: "finder", label: "Finder", Glyph: FinderGlyph },
  { kind: "app", id: "case-studies", label: "Case Studies", Glyph: DocumentGlyph },
  { kind: "app", id: "notes", label: "Notes", Glyph: NotesGlyph },
  { kind: "app", id: "time-machine", label: "Time Machine", Glyph: TimeMachineGlyph },
  { kind: "app", id: "terminal", label: "Terminal", Glyph: TerminalGlyph },
  {
    kind: "link",
    id: "mail",
    label: "Mail",
    href: `mailto:${CONTACT_EMAIL}`,
    external: true,
    Glyph: MailGlyph,
  },
  { kind: "separator" },
  // Each social icon links to the service it names, enforced in content/links.ts.
  ...SOCIAL_LINKS.map((link) => ({
    kind: "link" as const,
    id: link.id,
    label: link.label,
    href: link.url,
    external: true,
    Glyph: SOCIAL_GLYPHS[link.id],
  })),
  { kind: "separator" },
  { kind: "app", id: "trash", label: "Trash", Glyph: TrashGlyph },
];

type Props = {
  runningApps?: DockAppId[];
  onOpenApp?: (id: DockAppId) => void;
  /** Reports icon rectangles so a minimising window can fly into the right one. */
  registerRect?: (id: string, rect: DOMRect) => void;
};

export function Dock({ runningApps = [], onOpenApp, registerRect }: Props) {
  const pointerX = useMotionValue<number>(Number.POSITIVE_INFINITY);
  const reduceMotion = useReducedMotion();

  // Resting centres, captured before any icon has grown. Measuring live rects
  // during magnification would feed each icon's own growth back into the
  // distance calculation, which makes the falloff drift and jitter.
  const itemRefs = useRef(new Map<string, HTMLElement>());
  const [centres, setCentres] = useState<Record<string, number>>({});

  const measure = useCallback(() => {
    const next: Record<string, number> = {};
    for (const [id, el] of itemRefs.current) {
      const rect = el.getBoundingClientRect();
      next[id] = rect.left + rect.width / 2;
      registerRect?.(id, rect);
    }
    setCentres(next);
  }, [registerRect]);

  // Publish resting rects once on mount and after any resize, so minimise has
  // a target even if the pointer has never been near the dock.
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-3">
      <nav
        aria-label="Dock"
        onPointerEnter={(event) => {
          if (event.pointerType === "touch") return;
          measure();
        }}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          pointerX.set(event.clientX);
        }}
        onPointerLeave={() => pointerX.set(Number.POSITIVE_INFINITY)}
        className="pointer-events-auto flex items-end rounded-2xl border border-[var(--window-border)] px-2.5 py-1.5 shadow-[var(--window-shadow)] backdrop-blur-2xl"
        style={{ background: "var(--sidebar-tint)", gap: "var(--dock-gap)" }}
      >
        {ENTRIES.map((entry, index) =>
          entry.kind === "separator" ? (
            <div
              key={`sep-${index}`}
              aria-hidden
              className="h-14 w-px self-center bg-[var(--window-border)]"
            />
          ) : (
            <DockItem
              key={entry.id}
              entry={entry}
              pointerX={pointerX}
              centreX={centres[entry.id]}
              registerRef={(el) => {
                if (el) itemRefs.current.set(entry.id, el);
                else itemRefs.current.delete(entry.id);
              }}
              reduceMotion={Boolean(reduceMotion)}
              running={entry.kind === "app" && runningApps.includes(entry.id)}
              onOpenApp={onOpenApp}
            />
          ),
        )}
      </nav>
    </div>
  );
}

function DockItem({
  entry,
  pointerX,
  centreX,
  registerRef,
  reduceMotion,
  running,
  onOpenApp,
}: {
  entry: Extract<DockEntry, { kind: "app" | "link" }>;
  pointerX: MotionValue<number>;
  centreX: number | undefined;
  registerRef: (el: HTMLElement | null) => void;
  reduceMotion: boolean;
  running: boolean;
  onOpenApp?: (id: DockAppId) => void;
}) {
  const [bouncing, setBouncing] = useState(false);

  // Cubic falloff over three neighbours either side, peaking at maxScale.
  const range = BASE_SIZE * (neighbours + 0.5);
  const scale = useTransform(pointerX, (x) => {
    if (reduceMotion || !Number.isFinite(x) || centreX === undefined) return 1;
    const distance = Math.abs(x - centreX);
    if (distance > range) return 1;
    const t = 1 - distance / range;
    return 1 + (maxScale - 1) * t * t * t;
  });

  const smoothScale = useSpring(scale, { stiffness: 520, damping: 34, mass: 0.32 });
  const size = useTransform(smoothScale, (s) => BASE_SIZE * s);
  // The glyph grows with its tile, as a real dock icon does.
  const glyphSize = useTransform(smoothScale, (s) => 27 * s);

  const { Glyph, label } = entry;

  const launch = () => {
    if (entry.kind !== "app") return;
    if (!reduceMotion) {
      setBouncing(true);
      // Two bounces, matching the launch animation below.
      window.setTimeout(() => setBouncing(false), 900);
    }
    onOpenApp?.(entry.id);
  };

  const inner = (
    <motion.span
      className="flex items-center justify-center text-foreground"
      style={{ width: glyphSize, height: glyphSize }}
      animate={bouncing ? { y: [0, -18, 0, -11, 0] } : { y: 0 }}
      transition={
        bouncing
          ? { duration: 0.9, times: [0, 0.25, 0.5, 0.75, 1], ease: "easeOut" }
          : { duration: 0.15 }
      }
    >
      <Glyph className="h-full w-full" />
    </motion.span>
  );

  const shared =
    "group relative flex items-center justify-center rounded-xl border border-transparent bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent dark:bg-white/10";

  return (
    <div ref={registerRef} className="flex flex-col items-center">
      <motion.div style={{ width: size, height: size }} className="flex items-end">
        {entry.kind === "link" ? (
          <a
            href={entry.href}
            target={entry.external ? "_blank" : undefined}
            rel={entry.external ? "noreferrer noopener" : undefined}
            aria-label={label}
            className={`${shared} h-full w-full`}
          >
            {inner}
            <Tooltip label={label} />
          </a>
        ) : (
          <button
            type="button"
            onClick={launch}
            aria-label={label}
            className={`${shared} h-full w-full`}
          >
            {inner}
            <Tooltip label={label} />
          </button>
        )}
      </motion.div>

      <span
        aria-hidden
        className={`mt-1 h-1 w-1 rounded-full ${
          running ? "bg-foreground/70" : "bg-transparent"
        }`}
      />
    </div>
  );
}

function Tooltip({ label }: { label: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--window-border)] px-2 py-0.5 text-2xs opacity-0 shadow-sm backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      style={{ background: "var(--sidebar-tint)" }}
    >
      {label}
    </span>
  );
}
