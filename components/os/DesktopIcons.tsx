"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion } from "motion/react";
import { FOLDER_TONES } from "@/components/icons/AppIcon";
import { FileIcon } from "@/components/icons/FileIcon";
import { FOLDER_LABELS, type Folder } from "@/lib/schema";

/** 96px column snap, from the spec. Rows are taller to fit the label. */
const COL = 96;
const ROW = 104;
const TOP_INSET = 34; // clears the 24px menu bar
const RIGHT_INSET = 12;
const BOTTOM_RESERVE = 120; // keeps the bottom row clear of the dock

export type DesktopItem =
  | {
      kind: "project";
      id: string;
      slug: string;
      title: string;
      subtitle: string;
      /** Tints the document icon, so the desktop is not one colour of paper. */
      folder: Folder;
    }
  | { kind: "folder"; id: string; folder: Folder; title: string; count: number };

type Point = { x: number; y: number };

type Props = {
  items: DesktopItem[];
  onOpen: (item: DesktopItem) => void;
  onGetInfo?: (item: DesktopItem) => void;
  onQuickLook?: (item: DesktopItem) => void;
};

export function DesktopIcons({ items, onOpen, onGetInfo, onQuickLook }: Props) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const [positions, setPositions] = useState<Record<string, Point>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [marquee, setMarquee] = useState<{ from: Point; to: Point } | null>(null);
  const [menu, setMenu] = useState<{ item: DesktopItem; at: Point } | null>(null);

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /** Right aligned grid, filling down each column then moving left. */
  const layout = useMemo(() => {
    if (!size) return {};
    const perColumn = Math.max(1, Math.floor((size.height - TOP_INSET - BOTTOM_RESERVE) / ROW));
    const map: Record<string, Point> = {};
    items.forEach((item, index) => {
      const column = Math.floor(index / perColumn);
      const row = index % perColumn;
      map[item.id] = {
        x: size.width - RIGHT_INSET - (column + 1) * COL,
        y: TOP_INSET + row * ROW,
      };
    });
    return map;
  }, [items, size]);

  /** Snaps to the 96px column grid measured from the right edge. */
  const snap = useCallback(
    (point: Point): Point => {
      if (!size) return point;
      const fromRight = size.width - point.x - COL;
      const columns = Math.max(0, Math.round((fromRight - RIGHT_INSET) / COL));
      const rows = Math.max(0, Math.round((point.y - TOP_INSET) / ROW));
      return {
        x: size.width - COL - RIGHT_INSET - columns * COL,
        y: TOP_INSET + rows * ROW,
      };
    },
    [size],
  );

  useEffect(() => {
    if (!menu) return;
    // Next hydrates the whole document, so React's delegated listener sits on
    // the same node as this one. stopPropagation inside the menu would not stop
    // a sibling listener on that node, which unmounted the menu on pointerdown
    // before the click could land. Test for containment instead.
    const dismiss = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("scroll", dismiss, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("scroll", dismiss, true);
    };
  }, [menu]);

  const positionOf = (id: string): Point | null => positions[id] ?? layout[id] ?? null;

  /** Rubber band selection, started on empty desktop. */
  const onSurfacePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target !== surfaceRef.current || event.button !== 0) return;

    const rect = surfaceRef.current.getBoundingClientRect();
    const start = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    setSelected(new Set());
    setMarquee({ from: start, to: start });

    const move = (e: PointerEvent) => {
      const to = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setMarquee({ from: start, to });

      const box = {
        left: Math.min(start.x, to.x),
        right: Math.max(start.x, to.x),
        top: Math.min(start.y, to.y),
        bottom: Math.max(start.y, to.y),
      };

      const hit = new Set<string>();
      for (const item of items) {
        const p = positionOf(item.id);
        if (!p) continue;
        if (p.x < box.right && p.x + COL > box.left && p.y < box.bottom && p.y + ROW > box.top) {
          hit.add(item.id);
        }
      }
      setSelected(hit);
    };

    const up = () => {
      setMarquee(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div
      ref={surfaceRef}
      onPointerDown={onSurfacePointerDown}
      onContextMenu={(event) => {
        if (event.target === surfaceRef.current) event.preventDefault();
      }}
      className="absolute inset-0 overflow-hidden"
    >
      {items.map((item) => {
        const p = positionOf(item.id);
        if (!p) return null;

        return (
          <DesktopIcon
            key={item.id}
            item={item}
            position={p}
            selected={selected.has(item.id)}
            onSelect={() => setSelected(new Set([item.id]))}
            onOpen={() => onOpen(item)}
            onDropAt={(next) =>
              setPositions((prev) => ({ ...prev, [item.id]: snap(next) }))
            }
            onContextMenu={(at) => {
              setSelected(new Set([item.id]));
              setMenu({ item, at });
            }}
          />
        );
      })}

      {marquee && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-sm border border-accent"
          style={{
            left: Math.min(marquee.from.x, marquee.to.x),
            top: Math.min(marquee.from.y, marquee.to.y),
            width: Math.abs(marquee.to.x - marquee.from.x),
            height: Math.abs(marquee.to.y - marquee.from.y),
            background: "color-mix(in srgb, var(--color-accent) 22%, transparent)",
          }}
        />
      )}

      {menu && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Actions for ${menu.item.title}`}
          className="fixed z-50 w-[176px] rounded-lg border border-[var(--window-border)] p-1 shadow-[var(--window-shadow)] backdrop-blur-xl"
          // Flip back from the right and bottom edges so the menu never opens
          // off screen, which it did on the right hand icon column.
          style={{
            left: Math.min(menu.at.x, size ? size.width - 184 : menu.at.x),
            top: Math.min(menu.at.y, size ? size.height - 120 : menu.at.y),
            background: "var(--sidebar-tint)",
          }}
        >
          {[
            { label: "Open", action: () => onOpen(menu.item) },
            { label: "Get Info", action: () => onGetInfo?.(menu.item), disabled: !onGetInfo },
            { label: "Quick Look", action: () => onQuickLook?.(menu.item), disabled: !onQuickLook },
          ].map((entry) => (
            <button
              key={entry.label}
              type="button"
              role="menuitem"
              disabled={entry.disabled}
              aria-disabled={entry.disabled || undefined}
              onClick={() => {
                entry.action();
                setMenu(null);
              }}
              className={`flex w-full rounded px-2 py-1 text-left text-xs focus-visible:bg-accent focus-visible:text-[var(--accent-contrast)] focus-visible:outline-none ${
                entry.disabled
                  ? "cursor-default text-foreground-muted opacity-50"
                  : "hover:bg-accent hover:text-[var(--accent-contrast)]"
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DesktopIcon({
  item,
  position,
  selected,
  onSelect,
  onOpen,
  onDropAt,
  onContextMenu,
}: {
  item: DesktopItem;
  position: Point;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onDropAt: (point: Point) => void;
  onContextMenu: (at: Point) => void;
}) {
  const reduceMotion = useReducedMotion();

  // Position lives in motion values rather than CSS offsets. Motion's drag
  // writes to these same values, so snapping on drop is a matter of setting
  // them, with no leftover transform to fight with the layout.
  const x = useMotionValue(position.x);
  const y = useMotionValue(position.y);

  useEffect(() => {
    x.set(position.x);
    y.set(position.y);
  }, [position.x, position.y, x, y]);

  return (
    <motion.button
      type="button"
      drag
      dragMomentum={false}
      dragElastic={0}
      style={{ x, y, width: COL }}
      onDragEnd={() => onDropAt({ x: x.get(), y: y.get() })}
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onContextMenu({ x: event.clientX, y: event.clientY });
      }}
      aria-label={`${item.title}${item.kind === "folder" ? " folder" : ""}`}
      className="absolute left-0 top-0 flex cursor-default flex-col items-center gap-1 rounded-lg p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      animate={{
        backgroundColor: selected
          ? "color-mix(in srgb, var(--color-accent) 32%, transparent)"
          : "rgba(0,0,0,0)",
      }}
      transition={{ duration: reduceMotion ? 0.12 : 0.14 }}
      whileDrag={{ scale: reduceMotion ? 1 : 1.06, zIndex: 30 }}
    >
      {/* The label still flips with the theme: dark text on the light
          wallpaper, white on the dark one. The icon carries its own tile. */}
      {/* Files and folders, not app tiles. The desktop holds documents. */}
      <FileIcon
        kind={item.kind === "folder" ? "folder" : "document"}
        tone={FOLDER_TONES[item.folder]}
        size={48}
      />
      <span className="line-clamp-2 rounded px-1 text-2xs leading-tight text-[#12242e] [text-shadow:0_1px_2px_rgba(255,255,255,0.85)] dark:text-white dark:[text-shadow:0_1px_3px_rgba(0,0,0,0.85)]">
        {item.title}
      </span>
    </motion.button>
  );
}

export function folderItem(folder: Folder, count: number): DesktopItem {
  return {
    kind: "folder",
    id: `folder:${folder}`,
    folder,
    title: FOLDER_LABELS[folder],
    count,
  };
}
