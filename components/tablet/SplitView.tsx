"use client";

import { useCallback, useRef, useState } from "react";

/** The two resting ratios iPadOS snaps to, plus their mirror. */
const SNAP_POINTS = [0.3, 0.5, 0.7];

type Props = {
  primary: React.ReactNode;
  secondary: React.ReactNode;
  secondaryTitle: string;
  onCloseSecondary: () => void;
};

export function SplitView({ primary, secondary, secondaryTitle, onCloseSecondary }: Props) {
  const [ratio, setRatio] = useState(0.5);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDrag = useCallback((event: React.PointerEvent) => {
    event.preventDefault();
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();

    const move = (e: PointerEvent) => {
      const next = (e.clientX - rect.left) / rect.width;
      setRatio(Math.min(0.75, Math.max(0.25, next)));
    };

    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      // Settle on the nearest of the standard splits.
      setRatio((current) =>
        SNAP_POINTS.reduce((best, point) =>
          Math.abs(point - current) < Math.abs(best - current) ? point : best,
        ),
      );
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }, []);

  return (
    <div ref={containerRef} className="flex h-full min-h-0">
      <section
        className="min-w-0 overflow-auto"
        style={{ width: `${ratio * 100}%` }}
        aria-label="Primary app"
      >
        {primary}
      </section>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize split"
        tabIndex={0}
        onPointerDown={startDrag}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") setRatio((r) => Math.max(0.25, r - 0.05));
          if (event.key === "ArrowRight") setRatio((r) => Math.min(0.75, r + 0.05));
        }}
        className="flex w-3 shrink-0 cursor-col-resize touch-none items-center justify-center border-x focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        style={{ borderColor: "var(--window-border)", background: "var(--surface-secondary)" }}
      >
        <span aria-hidden className="h-9 w-0.5 rounded-full bg-foreground/30" />
      </div>

      <section
        className="flex min-w-0 flex-1 flex-col"
        aria-label={`${secondaryTitle}, secondary app`}
      >
        <div
          className="flex shrink-0 items-center gap-2 border-b px-3 py-1.5"
          style={{ borderColor: "var(--window-border)", background: "var(--titlebar)" }}
        >
          <span className="truncate text-2xs font-semibold">{secondaryTitle}</span>
          <button
            type="button"
            onClick={onCloseSecondary}
            aria-label="Close split view"
            className="ml-auto flex h-11 w-11 items-center justify-center text-foreground-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M3 3l8 8M11 3l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{secondary}</div>
      </section>
    </div>
  );
}
