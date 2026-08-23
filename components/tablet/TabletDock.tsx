"use client";

import { useRef, useState } from "react";
import type { AppSpec } from "@/components/apps/AppContent";

export type TabletDockApp = {
  id: string;
  label: string;
  spec: AppSpec;
  Glyph: (props: { size?: number; className?: string }) => React.ReactElement;
};

type Props = {
  apps: TabletDockApp[];
  onLaunch: (spec: AppSpec, id: string) => void;
  /** Dropping an icon on the right edge opens it beside the current app. */
  onDropRight: (spec: AppSpec) => void;
  registerRect: (id: string, rect: DOMRect) => void;
};

/**
 * The floating dock pill. Icons launch on tap, and dragging one to the right
 * edge of the screen opens it in Split View, which is how iPadOS does it.
 */
export function TabletDock({ apps, onLaunch, onDropRight, registerRect }: Props) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overRightEdge, setOverRightEdge] = useState(false);
  const movedRef = useRef(false);

  const startDrag = (event: React.PointerEvent, app: TabletDockApp) => {
    movedRef.current = false;
    setDraggingId(app.id);

    const move = (e: PointerEvent) => {
      if (Math.abs(e.clientX - event.clientX) > 6 || Math.abs(e.clientY - event.clientY) > 6) {
        movedRef.current = true;
      }
      setOverRightEdge(e.clientX > window.innerWidth * 0.66);
    };

    const up = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDraggingId(null);
      setOverRightEdge(false);
      if (movedRef.current && e.clientX > window.innerWidth * 0.66) onDropRight(app.spec);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <>
      {overRightEdge && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-y-0 right-0 z-30 w-1/3 border-l-2 border-accent bg-accent/15"
        />
      )}

      <nav
        aria-label="Dock"
        className="fixed inset-x-0 bottom-7 z-40 flex justify-center"
      >
        <ul
          className="flex items-center gap-3 border border-[var(--window-border)] px-3 py-2 shadow-[var(--window-shadow)] backdrop-blur-2xl"
          style={{ background: "var(--sidebar-tint)", borderRadius: "var(--ipad-dock-radius)" }}
        >
          {apps.map((app) => (
            <li key={app.id}>
              <button
                type="button"
                ref={(el) => {
                  if (el) registerRect(app.id, el.getBoundingClientRect());
                }}
                onPointerDown={(event) => startDrag(event, app)}
                onClick={() => {
                  // A drag that ended on the right edge already opened a split.
                  if (!movedRef.current) onLaunch(app.spec, app.id);
                }}
                aria-label={app.label}
                // 44px minimum touch target throughout the tablet shell.
                className={`flex items-center justify-center border border-white/25 bg-white/25 text-[#16303c] shadow-sm backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:bg-white/20 dark:text-white ${
                  draggingId === app.id ? "scale-110 opacity-80" : ""
                }`}
                style={{
                  width: "var(--ipad-dock-tile)",
                  height: "var(--ipad-dock-tile)",
                  borderRadius: "22%",
                  touchAction: "none",
                }}
              >
                <app.Glyph size={28} />
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
