"use client";

import { useRef, useState } from "react";
import type { PhoneIcon } from "./types";

type Props = {
  pages: PhoneIcon[][];
  dock: PhoneIcon[];
  onLaunch: (icon: PhoneIcon, rect: DOMRect) => void;
};

/**
 * Two swipeable pages of squircle icons, four per row, with page dots and a
 * fixed dock. Paging uses CSS scroll snapping so it follows the finger exactly
 * and needs no gesture maths.
 */
export function HomeScreen({ pages, dock, onLaunch }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollerRef}
        onScroll={(event) => {
          const el = event.currentTarget;
          setPage(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {pages.map((icons, index) => (
          <section
            key={index}
            aria-label={`Home screen page ${index + 1}`}
            className="w-full shrink-0 snap-center px-6 pt-4"
          >
            <ul className="grid grid-cols-4 gap-x-4 gap-y-5">
              {icons.map((icon) => (
                <li key={icon.id}>
                  <IconButton icon={icon} onLaunch={onLaunch} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="flex shrink-0 justify-center gap-1.5 py-3" aria-hidden>
        {pages.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 w-1.5 rounded-full transition-opacity ${
              index === page ? "bg-foreground opacity-90" : "bg-foreground opacity-35"
            }`}
          />
        ))}
      </div>

      <nav
        aria-label="Dock"
        className="mx-4 mb-3 shrink-0 rounded-3xl border border-[var(--window-border)] px-3 py-3 backdrop-blur-2xl"
        style={{ background: "var(--sidebar-tint)" }}
      >
        <ul className="grid grid-cols-4 gap-4">
          {dock.map((icon) => (
            <li key={icon.id}>
              <IconButton icon={icon} onLaunch={onLaunch} hideLabel />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function IconButton({
  icon,
  onLaunch,
  hideLabel,
}: {
  icon: PhoneIcon;
  onLaunch: (icon: PhoneIcon, rect: DOMRect) => void;
  hideLabel?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const Glyph = icon.Glyph;
  const body = (
    <>
      <span
        className="flex h-[58px] w-[58px] items-center justify-center border border-white/25 bg-white/30 text-[#16303c] shadow-md backdrop-blur-md dark:bg-white/20 dark:text-white"
        style={{ borderRadius: "22%" }}
      >
        <Glyph size={26} />
      </span>
      {!hideLabel && (
        <span className="line-clamp-2 text-center text-2xs leading-tight text-[#12242e] [text-shadow:0_1px_2px_rgba(255,255,255,0.85)] dark:text-white dark:[text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">
          {icon.label}
        </span>
      )}
    </>
  );

  if (icon.href) {
    return (
      <a
        href={icon.href}
        className="flex flex-col items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label={icon.label}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        const rect = ref.current?.getBoundingClientRect();
        if (rect) onLaunch(icon, rect);
      }}
      aria-label={icon.label}
      className="flex w-full flex-col items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {body}
    </button>
  );
}
