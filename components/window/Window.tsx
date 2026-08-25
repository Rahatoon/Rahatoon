"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { TrafficLights } from "./TrafficLights";
import {
  MIN_HEIGHT,
  MIN_WIDTH,
  useWindowManager,
  type Rect,
  type WindowInstance,
} from "@/lib/useWindowManager";
import { genieMinimiseDurationMs, windowOpenSpring } from "@/lib/physics";

const MENU_BAR_HEIGHT = 24;

/**
 * Which window frame from the Big Sur kit an app wears.
 *
 * "sidebar" is `#01 Window Frame/Active/Sidebar`: no title bar at all, the
 * sidebar runs the full height of the window and owns its left corners, and
 * the traffic lights sit on the sidebar rather than in a bar of their own.
 * Everything else is `#01 Window Frame/Active/Titlebar`, a 28px bar with the
 * title centred in it.
 */
const SIDEBAR_CHROME = new Set(["finder"]);

type DragProps = {
  onPointerDown: (event: React.PointerEvent) => void;
  onDoubleClick: () => void;
};

const WindowDragContext = createContext<DragProps | null>(null);

/**
 * Lets an app make part of itself the window's drag region.
 *
 * A sidebar window has no title bar, so its toolbar is what you drag it by, the
 * way macOS does it. An invisible strip cannot do that job: put it above the
 * app and it swallows every toolbar click, put it below and the app's own
 * boxes catch the press before it ever reaches the strip.
 */
export function useWindowDrag() {
  return useContext(WindowDragContext);
}

/** The eight resize handles, and which edges each one moves. */
const HANDLES = [
  { id: "n", cls: "top-0 left-3 right-3 h-1.5 cursor-ns-resize", dx: 0, dy: -1, w: 0, h: -1 },
  { id: "s", cls: "bottom-0 left-3 right-3 h-1.5 cursor-ns-resize", dx: 0, dy: 0, w: 0, h: 1 },
  { id: "w", cls: "left-0 top-3 bottom-3 w-1.5 cursor-ew-resize", dx: -1, dy: 0, w: -1, h: 0 },
  { id: "e", cls: "right-0 top-3 bottom-3 w-1.5 cursor-ew-resize", dx: 0, dy: 0, w: 1, h: 0 },
  { id: "nw", cls: "top-0 left-0 h-3 w-3 cursor-nwse-resize", dx: -1, dy: -1, w: -1, h: -1 },
  { id: "ne", cls: "top-0 right-0 h-3 w-3 cursor-nesw-resize", dx: 0, dy: -1, w: 1, h: -1 },
  { id: "sw", cls: "bottom-0 left-0 h-3 w-3 cursor-nesw-resize", dx: -1, dy: 0, w: -1, h: 1 },
  { id: "se", cls: "bottom-0 right-0 h-3 w-3 cursor-nwse-resize", dx: 0, dy: 0, w: 1, h: 1 },
] as const;

type Props = {
  window: WindowInstance;
  zIndex: number;
  focused: boolean;
  children: React.ReactNode;
};

export function Window({ window: win, zIndex, focused, children }: Props) {
  const { close, minimise, toggleZoom, focus, setFrame, dockRects } = useWindowManager();
  const reduceMotion = useReducedMotion();
  const sidebarChrome = SIDEBAR_CHROME.has(win.appId);
  const [genie, setGenie] = useState<{ x: number; y: number } | null>(null);
  const frameRef = useRef(win.frame);
  frameRef.current = win.frame;

  // Keep windows on screen when the viewport shrinks.
  useEffect(() => {
    const onResize = () => {
      const f = frameRef.current;
      const maxX = globalThis.innerWidth - 80;
      const maxY = globalThis.innerHeight - 80;
      if (f.x <= maxX && f.y <= maxY) return;
      setFrame(win.id, { ...f, x: Math.min(f.x, maxX), y: Math.min(f.y, maxY) });
    };
    globalThis.addEventListener("resize", onResize);
    return () => globalThis.removeEventListener("resize", onResize);
  }, [win.id, setFrame]);

  const startDrag = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    focus(win.id);

    const start = { x: event.clientX, y: event.clientY };
    const origin = { ...frameRef.current };

    const move = (e: PointerEvent) => {
      setFrame(win.id, {
        ...origin,
        x: origin.x + (e.clientX - start.x),
        // Never let the title bar hide behind the menu bar.
        y: Math.max(MENU_BAR_HEIGHT, origin.y + (e.clientY - start.y)),
      });
    };
    const up = () => {
      globalThis.removeEventListener("pointermove", move);
      globalThis.removeEventListener("pointerup", up);
    };
    globalThis.addEventListener("pointermove", move);
    globalThis.addEventListener("pointerup", up);
  };

  const startResize = (event: React.PointerEvent, handle: (typeof HANDLES)[number]) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus(win.id);

    const start = { x: event.clientX, y: event.clientY };
    const origin = { ...frameRef.current };

    const move = (e: PointerEvent) => {
      const deltaX = e.clientX - start.x;
      const deltaY = e.clientY - start.y;

      let { x, y, width, height } = origin;

      width = Math.max(MIN_WIDTH, origin.width + handle.w * deltaX);
      height = Math.max(MIN_HEIGHT, origin.height + handle.h * deltaY);

      // Dragging a left or top edge moves the origin as well as the size, and
      // must stop moving once the minimum size is reached.
      if (handle.dx === -1) x = origin.x + (origin.width - width);
      if (handle.dy === -1) y = Math.max(MENU_BAR_HEIGHT, origin.y + (origin.height - height));

      setFrame(win.id, { x, y, width, height });
    };
    const up = () => {
      globalThis.removeEventListener("pointermove", move);
      globalThis.removeEventListener("pointerup", up);
    };
    globalThis.addEventListener("pointermove", move);
    globalThis.addEventListener("pointerup", up);
  };

  /** Genie: scale and skew down into this app's dock icon. */
  const dragProps = useMemo<DragProps>(
    () => ({ onPointerDown: startDrag, onDoubleClick: () => toggleZoom(win.id) }),
    // startDrag closes over refs and stable setters, so it does not need to be
    // a dependency for correctness here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [win.id, toggleZoom],
  );

  const handleMinimise = () => {
    if (reduceMotion) {
      minimise(win.id);
      return;
    }
    const rect = dockRects.current.get(win.appId);
    const targetX = rect
      ? rect.left + rect.width / 2 - (win.frame.x + win.frame.width / 2)
      : 0;
    const targetY = rect
      ? rect.top - (win.frame.y + win.frame.height / 2)
      : globalThis.innerHeight - win.frame.y;
    setGenie({ x: targetX, y: targetY });
    globalThis.setTimeout(() => {
      setGenie(null);
      minimise(win.id);
    }, genieMinimiseDurationMs);
  };

  if (win.minimised) return null;

  return (
    <WindowDragContext.Provider value={dragProps}>
    <motion.div
      role="dialog"
      aria-label={win.title}
      aria-modal={false}
      // Lets the metrics check find a window's own bounds without guessing at
      // the DOM shape around it.
      data-window={win.appId}
      onPointerDown={() => focus(win.id)}
      className="absolute flex flex-col overflow-hidden border"
      style={{
        borderRadius: "var(--window-radius)",
        left: win.frame.x,
        top: win.frame.y,
        width: win.frame.width,
        height: win.frame.height,
        zIndex,
        borderColor: "var(--window-border)",
        background: "var(--surface)",
        // The focused window keeps the full shadow, unfocused ones drop back.
        boxShadow: focused ? "var(--window-shadow)" : "var(--window-shadow-unfocused)",
      }}
      initial={reduceMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
      animate={
        genie
          ? { x: genie.x, y: genie.y, scale: 0.06, skewX: 22, opacity: 0 }
          : { scale: 1, opacity: 1, x: 0, y: 0, skewX: 0 }
      }
      // Closing is a quick fade, not a spring: a closed window should leave the
      // screen (and the DOM) immediately rather than ring out.
      exit={{ scale: 0.96, opacity: 0, transition: { duration: 0.12 } }}
      transition={
        genie
          ? { duration: genieMinimiseDurationMs / 1000, ease: [0.4, 0, 0.2, 1] }
          : reduceMotion
            ? { duration: 0.12 }
            : windowOpenSpring
      }
    >
      {sidebarChrome ? (
        <>
          {/* No title bar: the app fills the window and picks up the drag
              region itself through useWindowDrag. */}
          <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
          {/* Above the app, so the lights stay clickable over the sidebar. */}
          <div
            className="absolute z-20"
            style={{
              left: "var(--traffic-inset-unified)",
              top: "var(--traffic-inset-unified)",
            }}
          >
            <TrafficLights
              focused={focused}
              onClose={() => close(win.id)}
              onMinimise={handleMinimise}
              onZoom={() => toggleZoom(win.id)}
              zoomDisabled={!win.resizable}
            />
          </div>
        </>
      ) : (
        <>
          <div
            onPointerDown={startDrag}
            onDoubleClick={() => toggleZoom(win.id)}
            className="flex shrink-0 cursor-default items-center gap-3 border-b backdrop-blur-xl"
            style={{
              height: "var(--titlebar-height)",
              paddingLeft: "var(--traffic-inset)",
              paddingRight: "var(--traffic-inset)",
              borderColor: "var(--window-border)",
              background: "var(--titlebar)",
            }}
          >
            <TrafficLights
              focused={focused}
              onClose={() => close(win.id)}
              onMinimise={handleMinimise}
              onZoom={() => toggleZoom(win.id)}
              zoomDisabled={!win.resizable}
            />
            <span
              className={`pointer-events-none flex-1 truncate text-center text-sm font-semibold ${
                focused ? "text-foreground" : "text-foreground-muted"
              }`}
            >
              {win.title}
            </span>
            {/* Balances the traffic lights so the title sits centred. */}
            <span aria-hidden className="w-[52px] shrink-0" />
          </div>

          <div className="min-h-0 flex-1 overflow-auto">{children}</div>
        </>
      )}

      {win.resizable &&
        !win.zoomed &&
        HANDLES.map((handle) => (
          <div
            key={handle.id}
            onPointerDown={(event) => startResize(event, handle)}
            className={`absolute ${handle.cls}`}
            style={{ touchAction: "none" }}
          />
        ))}
    </motion.div>
    </WindowDragContext.Provider>
  );
}

export type { Rect };
