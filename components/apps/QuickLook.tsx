"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { OSProject } from "@/lib/osData";
import { formatYearRange } from "@/lib/projectFacts";

/**
 * Quick Look: a modal preview over the whole shell, dismissed with escape or a
 * click outside, exactly like pressing space on a file in Finder.
 */
export function QuickLook({
  project,
  onClose,
  onOpen,
}: {
  project: OSProject;
  onClose: () => void;
  onOpen: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-sm"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.16 }}
    >
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Quick Look, ${project.title}`}
        onClick={(event) => event.stopPropagation()}
        className="w-[min(680px,88vw)] overflow-hidden rounded-xl border shadow-[var(--window-shadow)] outline-none"
        style={{ borderColor: "var(--window-border)", background: "var(--surface)" }}
        initial={reduceMotion ? { opacity: 0 } : { scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0, transition: { duration: 0.12 } }}
        transition={reduceMotion ? { duration: 0.12 } : { type: "spring", stiffness: 380, damping: 30 }}
      >
        <div className="flex aspect-video w-full items-center justify-center border-b border-dashed border-[var(--window-border)] bg-surface-secondary">
          <span className="px-8 text-center font-mono text-2xs text-foreground-muted">
            {project.cover.alt}
          </span>
        </div>

        <div className="flex items-center gap-4 px-5 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{project.title}</p>
            <p className="truncate font-mono text-2xs text-foreground-muted">
              {formatYearRange(project)} · {project.role}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpen}
            className="ml-auto shrink-0 rounded-md bg-accent px-3 py-1 text-2xs text-[var(--accent-contrast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Open
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
