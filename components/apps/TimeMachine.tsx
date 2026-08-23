"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { OSProject } from "@/lib/osData";
import { formatOutcome } from "@/lib/projectFacts";

const OUTCOME_STYLE = {
  kept: { label: "Kept", colour: "#28c840" },
  abandoned: { label: "Abandoned", colour: "#ff5f57" },
  rebuilt: { label: "Rebuilt", colour: "#febc2e" },
} as const;

/**
 * Time Machine: the process spine.
 *
 * A full screen takeover with the project's iterations receding into
 * perspective, and a scrubber down the right edge. Arrow keys or the scrubber
 * move between them, escape exits.
 *
 * A project with no iterations still opens. It shows an empty state rather than
 * hiding the feature, because "no process recorded yet" is itself information
 * an assessor should see.
 */
export function TimeMachine({
  project,
  onClose,
}: {
  project: OSProject;
  onClose: () => void;
}) {
  const iterations = project.iterations;
  const [index, setIndex] = useState(iterations.length - 1);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const move = useCallback(
    (delta: number) =>
      setIndex((current) =>
        Math.min(iterations.length - 1, Math.max(0, current + delta)),
      ),
    [iterations.length],
  );

  useEffect(() => {
    rootRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "Escape":
          event.preventDefault();
          event.stopPropagation();
          onClose();
          break;
        case "ArrowUp":
        case "ArrowLeft":
          event.preventDefault();
          move(-1);
          break;
        case "ArrowDown":
        case "ArrowRight":
          event.preventDefault();
          move(1);
          break;
        default:
          break;
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [onClose, move]);

  return (
    <motion.div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Time Machine, ${project.title}`}
      className="fixed inset-0 z-[110] flex outline-none"
      style={{
        background:
          "radial-gradient(ellipse at 50% 12%, #123a45 0%, #0a1626 55%, #05080f 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
      transition={{ duration: reduceMotion ? 0.12 : 0.24 }}
    >
      <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-5 py-3 text-white/80">
        <span className="font-mono text-2xs uppercase tracking-widest">Time Machine</span>
        <span aria-hidden className="text-white/30">
          ·
        </span>
        <span className="text-xs font-semibold text-white">{project.title}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded border border-white/25 px-2.5 py-1 font-mono text-2xs text-white/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Escape to exit
        </button>
      </header>

      {iterations.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-6">
          <p className="max-w-[420px] text-center text-sm text-white/70">
            No iterations recorded for this project yet.
          </p>
        </div>
      ) : (
        <>
          <div
            className="relative flex-1"
            style={{ perspective: "1400px", perspectiveOrigin: "50% 42%" }}
          >
            {iterations.map((iteration, i) => {
              // Older iterations recede up and back into the distance, newer
              // ones are hidden entirely, so the stack reads as history behind
              // the version being looked at.
              const offset = index - i;
              const style = OUTCOME_STYLE[iteration.outcome];

              return (
                <motion.article
                  key={`${iteration.label}-${iteration.date}`}
                  aria-hidden={offset !== 0}
                  className="absolute left-1/2 top-1/2 w-[min(560px,72vw)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-white/15 bg-[#141b26]/95 shadow-[0_30px_90px_rgba(0,0,0,0.6)]"
                  animate={{
                    z: -offset * 190,
                    y: -offset * 46,
                    opacity: offset < 0 ? 0 : Math.max(0, 1 - offset * 0.3),
                    filter: `blur(${Math.min(Math.max(offset, 0) * 1.7, 6)}px)`,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0.12 }
                      : { type: "spring", stiffness: 260, damping: 30 }
                  }
                  style={{ zIndex: 100 - Math.abs(offset), transformStyle: "preserve-3d" }}
                >
                  <IterationPlate image={iteration.image} label={iteration.label} />

                  <div className="p-5">
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest"
                        style={{ background: `${style.colour}22`, color: style.colour }}
                      >
                        {formatOutcome(iteration.outcome)}
                      </span>
                      <span className="font-mono text-2xs text-white/50">{iteration.date}</span>
                    </div>
                    <h2 className="mt-2 text-base font-semibold text-white">
                      {iteration.label}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                      {iteration.note}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <nav
            aria-label="Iteration timeline"
            className="relative z-10 flex w-[168px] shrink-0 flex-col justify-center gap-1 border-l border-white/10 px-3 py-14"
          >
            {iterations.map((iteration, i) => (
              <button
                key={`${iteration.label}-scrub`}
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index}
                className={`flex items-center gap-2 rounded px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  i === index ? "bg-white/12" : "hover:bg-white/[0.06]"
                }`}
              >
                <span
                  aria-hidden
                  className="h-px flex-none transition-all"
                  style={{
                    width: i === index ? 22 : 12,
                    background: i === index ? "#ffffff" : "rgba(255,255,255,0.35)",
                  }}
                />
                <span className="min-w-0">
                  <span
                    className={`block font-mono text-[10px] ${
                      i === index ? "text-white" : "text-white/50"
                    }`}
                  >
                    {iteration.date}
                  </span>
                  <span
                    className={`block truncate text-[10px] ${
                      i === index ? "text-white/80" : "text-white/40"
                    }`}
                  >
                    v{i + 1}
                  </span>
                </span>
              </button>
            ))}
          </nav>
        </>
      )}
    </motion.div>
  );
}

/**
 * An iteration's photograph, or a labelled placeholder when there is none. The
 * file may be missing even when the frontmatter names one, and this runs on the
 * client where the filesystem cannot be checked, so a failed load falls back
 * rather than leaving a broken image in the stack.
 */
function IterationPlate({ image, label }: { image?: string; label: string }) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center border-b border-dashed border-white/15 bg-white/[0.04]">
        <span className="px-8 text-center font-mono text-2xs text-white/45">
          No image recorded for this iteration yet.
        </span>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10">
      <Image
        src={image}
        alt={`Iteration ${label}`}
        onError={() => setFailed(true)}
        fill
        sizes="(max-width: 768px) 100vw, 560px"
        className="object-cover"
      />
    </div>
  );
}
