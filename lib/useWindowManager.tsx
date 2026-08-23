"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { dockCascadeOffsetPx } from "@/lib/physics";

export type AppId =
  | "finder"
  | "case-study"
  | "get-info"
  | "notes"
  | "terminal"
  | "trash"
  | "quick-look";

export type Rect = { x: number; y: number; width: number; height: number };

export type WindowInstance = {
  id: string;
  appId: AppId;
  title: string;
  /** App specific payload, for example the slug a case study window shows. */
  payload?: Record<string, string>;
  frame: Rect;
  minimised: boolean;
  zoomed: boolean;
  /** Frame to restore to when un-zooming. */
  restoreFrame?: Rect;
  resizable: boolean;
};

/**
 * Default window size per app, so every entry point opens an app at the same
 * size without each call site having to remember. Finder is wide enough for
 * all five list columns beside the 220px sidebar: narrower and Role and Status
 * get pushed out of view.
 */
const APP_SIZE: Record<AppId, { width: number; height: number }> = {
  finder: { width: 980, height: 600 },
  "case-study": { width: 760, height: 560 },
  "get-info": { width: 320, height: 540 },
  notes: { width: 640, height: 560 },
  terminal: { width: 720, height: 460 },
  trash: { width: 520, height: 380 },
  "quick-look": { width: 720, height: 520 },
};

export const MIN_WIDTH = 480;
export const MIN_HEIGHT = 360;
const MENU_BAR_HEIGHT = 24;

type OpenOptions = {
  appId: AppId;
  title: string;
  payload?: Record<string, string>;
  width?: number;
  height?: number;
  resizable?: boolean;
  /** Opening the same app and payload focuses the existing window instead. */
  singleton?: boolean;
};

type WindowManagerValue = {
  /** Ordered back to front. The last entry is topmost. */
  windows: WindowInstance[];
  focusedId: string | null;
  /** Dock icon rectangles, so minimise can fly into the right icon. */
  dockRects: React.RefObject<Map<string, DOMRect>>;
  open: (options: OpenOptions) => string;
  close: (id: string) => void;
  minimise: (id: string) => void;
  restore: (id: string) => void;
  toggleZoom: (id: string) => void;
  focus: (id: string) => void;
  setFrame: (id: string, frame: Rect) => void;
  /** Merges into a window's payload, so app state such as Finder's view mode
   *  lives on the window and can be driven from the menu bar. */
  setPayload: (id: string, patch: Record<string, string>) => void;
  cycle: () => void;
  bringAllToFront: () => void;
  runningApps: AppId[];
  /** Quick Look is modal over the whole shell, so it lives here, not in a window. */
  quickLookSlug: string | null;
  openQuickLook: (slug: string) => void;
  closeQuickLook: () => void;
  /** Time Machine is a full screen takeover, so it sits beside the stack too. */
  timeMachineSlug: string | null;
  openTimeMachine: (slug: string) => void;
  closeTimeMachine: () => void;
};

const WindowManagerContext = createContext<WindowManagerValue | null>(null);

export function WindowManagerProvider({ children }: { children: React.ReactNode }) {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [quickLookSlug, setQuickLookSlug] = useState<string | null>(null);
  const [timeMachineSlug, setTimeMachineSlug] = useState<string | null>(null);
  const dockRects = useRef(new Map<string, DOMRect>());
  const counter = useRef(0);
  const cascade = useRef(0);

  const focusedId = useMemo(() => {
    for (let i = windows.length - 1; i >= 0; i--) {
      const w = windows[i];
      if (w && !w.minimised) return w.id;
    }
    return null;
  }, [windows]);

  const focus = useCallback((id: string) => {
    setWindows((prev) => {
      const index = prev.findIndex((w) => w.id === id);
      if (index === -1 || index === prev.length - 1) {
        // Already topmost, but it may still need un-minimising.
        return prev.map((w) => (w.id === id ? { ...w, minimised: false } : w));
      }
      const next = [...prev];
      const [item] = next.splice(index, 1);
      if (!item) return prev;
      next.push({ ...item, minimised: false });
      return next;
    });
  }, []);

  const open = useCallback(
    (options: OpenOptions) => {
      const {
        appId,
        title,
        payload,
        resizable = true,
        singleton = true,
      } = options;
      const width = options.width ?? APP_SIZE[appId].width;
      const height = options.height ?? APP_SIZE[appId].height;

      let openedId = "";

      setWindows((prev) => {
        if (singleton) {
          const existing = prev.find(
            (w) =>
              w.appId === appId &&
              JSON.stringify(w.payload ?? {}) === JSON.stringify(payload ?? {}),
          );
          if (existing) {
            openedId = existing.id;
            const index = prev.indexOf(existing);
            const next = [...prev];
            next.splice(index, 1);
            next.push({ ...existing, minimised: false });
            return next;
          }
        }

        counter.current += 1;
        openedId = `win-${counter.current}`;

        // Cascade 28px down and right from the last opened window, wrapping
        // back to the start once it would run off the screen.
        const viewportWidth = typeof window === "undefined" ? 1440 : window.innerWidth;
        const viewportHeight = typeof window === "undefined" ? 900 : window.innerHeight;
        const step = cascade.current * dockCascadeOffsetPx;
        const baseX = Math.max(24, (viewportWidth - width) / 2 - 80);
        const baseY = MENU_BAR_HEIGHT + 24;

        if (baseX + step + width > viewportWidth - 12 || baseY + step + height > viewportHeight - 96) {
          cascade.current = 0;
        }
        const offset = cascade.current * dockCascadeOffsetPx;
        cascade.current += 1;

        return [
          ...prev,
          {
            id: openedId,
            appId,
            title,
            payload,
            frame: {
              x: baseX + offset,
              y: baseY + offset,
              width,
              height,
            },
            minimised: false,
            zoomed: false,
            resizable,
          },
        ];
      });

      return openedId;
    },
    [],
  );

  const close = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const minimise = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimised: true } : w)));
  }, []);

  const restore = useCallback((id: string) => focus(id), [focus]);

  const toggleZoom = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (w.zoomed) {
          return { ...w, zoomed: false, frame: w.restoreFrame ?? w.frame };
        }
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        return {
          ...w,
          zoomed: true,
          restoreFrame: w.frame,
          frame: {
            x: 8,
            y: MENU_BAR_HEIGHT + 8,
            width: viewportWidth - 16,
            height: viewportHeight - MENU_BAR_HEIGHT - 96,
          },
        };
      }),
    );
  }, []);

  const setFrame = useCallback((id: string, frame: Rect) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, frame } : w)));
  }, []);

  const setPayload = useCallback((id: string, patch: Record<string, string>) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, payload: { ...w.payload, ...patch } } : w)),
    );
  }, []);

  /** Bring every window forward, un-minimising any that were hidden. */
  const bringAllToFront = useCallback(() => {
    setWindows((prev) => prev.map((w) => ({ ...w, minimised: false })));
  }, []);

  /** cmd+` : send the front window to the back so the next one comes forward. */
  const cycle = useCallback(() => {
    setWindows((prev) => {
      const visible = prev.filter((w) => !w.minimised);
      if (visible.length < 2) return prev;
      const top = visible[visible.length - 1];
      if (!top) return prev;
      const next = prev.filter((w) => w.id !== top.id);
      next.unshift(top);
      return next;
    });
  }, []);

  const runningApps = useMemo(
    () => Array.from(new Set(windows.map((w) => w.appId))),
    [windows],
  );

  const openQuickLook = useCallback((slug: string) => setQuickLookSlug(slug), []);
  const closeQuickLook = useCallback(() => setQuickLookSlug(null), []);
  const openTimeMachine = useCallback((slug: string) => setTimeMachineSlug(slug), []);
  const closeTimeMachine = useCallback(() => setTimeMachineSlug(null), []);

  const value = useMemo(
    () => ({
      windows,
      focusedId,
      dockRects,
      open,
      close,
      minimise,
      restore,
      toggleZoom,
      focus,
      setFrame,
      setPayload,
      cycle,
      bringAllToFront,
      runningApps,
      quickLookSlug,
      openQuickLook,
      closeQuickLook,
      timeMachineSlug,
      openTimeMachine,
      closeTimeMachine,
    }),
    [
      windows,
      focusedId,
      open,
      close,
      minimise,
      restore,
      toggleZoom,
      focus,
      setFrame,
      setPayload,
      cycle,
      bringAllToFront,
      runningApps,
      quickLookSlug,
      openQuickLook,
      closeQuickLook,
      timeMachineSlug,
      openTimeMachine,
      closeTimeMachine,
    ],
  );

  return (
    <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>
  );
}

export function useWindowManager(): WindowManagerValue {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error("useWindowManager must be used inside a WindowManagerProvider");
  return ctx;
}
