"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GetInfo } from "@/components/apps/GetInfo";
import type { OSProject } from "@/lib/osData";

/** The two detents the sheet settles on, as fractions of the screen height. */
const SNAP_POINTS = [0.4, 0.92];

export function GetInfoSheet({
  project,
  onClose,
}: {
  project: OSProject;
  onClose: () => void;
}) {
  const [detent, setDetent] = useState(0);
  const reduceMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ y: number; height: number } | null>(null);
  const liveHeight = useRef<number | null>(null);
  /** Set while a drag settles, so releasing over the backdrop is not a tap. */
  const justDragged = useRef(false);
  const [dragHeight, setDragHeight] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const heightFraction = dragHeight ?? SNAP_POINTS[detent] ?? 0.4;

  const startDrag = (event: React.PointerEvent) => {
    event.preventDefault();
    dragStart.current = { y: event.clientY, height: heightFraction };

    const move = (e: PointerEvent) => {
      if (!dragStart.current) return;
      const delta = (dragStart.current.y - e.clientY) / window.innerHeight;
      const next = Math.min(0.96, Math.max(0.12, dragStart.current.height + delta));
      liveHeight.current = next;
      setDragHeight(next);
    };

    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);

      const current = liveHeight.current;
      liveHeight.current = null;
      dragStart.current = null;
      setDragHeight(null);
      if (current === null) return;

      // A drag can finish with the pointer over the backdrop, above a sheet
      // that is still animating. That release is the end of a gesture, not a
      // tap outside, so swallow the click it produces.
      justDragged.current = true;
      window.setTimeout(() => {
        justDragged.current = false;
      }, 250);

      // Dragged below the lowest detent, dismiss rather than snap back up.
      if (current < 0.24) {
        onClose();
        return;
      }
      setDetent(
        SNAP_POINTS.reduce(
          (best, point, index) =>
            Math.abs(point - current) < Math.abs((SNAP_POINTS[best] ?? 0) - current)
              ? index
              : best,
          0,
        ),
      );
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <motion.div
      className="absolute inset-0 z-[90] flex flex-col justify-end bg-black/35"
      onClick={(event) => {
        if (justDragged.current) return;
        if (event.target === event.currentTarget) onClose();
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.18 }}
    >
      <motion.div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} Info`}
        onClick={(event) => event.stopPropagation()}
        className="flex min-h-0 flex-col overflow-hidden border-t"
        style={{
          borderTopLeftRadius: "var(--ios-sheet-radius)",
          borderTopRightRadius: "var(--ios-sheet-radius)",
          borderColor: "var(--window-border)",
          background: "var(--surface)",
        }}
        initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        animate={{ y: 0, opacity: 1, height: `${heightFraction * 100}%` }}
        // Dismissal is a quick slide, not a spring, so the sheet leaves the
        // screen and the DOM promptly instead of ringing out.
        exit={
          reduceMotion
            ? { opacity: 0, transition: { duration: 0.12 } }
            : { y: "100%", transition: { duration: 0.18, ease: [0.32, 0.72, 0, 1] } }
        }
        transition={
          dragHeight !== null
            ? { duration: 0 }
            : reduceMotion
              ? { duration: 0.12 }
              : { type: "spring", stiffness: 380, damping: 34 }
        }
      >
        <div
          onPointerDown={startDrag}
          className="flex shrink-0 cursor-grab touch-none justify-center py-2.5"
        >
          <span
            aria-hidden
            className="rounded-full bg-foreground/30"
            style={{
              width: "var(--ios-sheet-handle-width)",
              height: "var(--ios-sheet-handle-height)",
            }}
          />
          <span className="sr-only">Drag to resize the info sheet</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <GetInfo project={project} />
        </div>
      </motion.div>
    </motion.div>
  );
}
