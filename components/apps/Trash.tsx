"use client";

import { TrashGlyph } from "@/components/icons/Glyphs";

/**
 * Trash. Nothing is ever in it, and that is the point: the abandoned work did
 * not get thrown away, it went into Concepts and Unbuilt where it can still be
 * read. The dock icon needed a destination rather than being a dead end.
 */
export function Trash({ onOpenConcepts }: { onOpenConcepts: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
      <span className="text-foreground-muted">
        <TrashGlyph size={40} />
      </span>
      <p className="text-sm font-semibold">Trash is empty</p>
      <p className="max-w-[340px] text-xs text-foreground-muted">
        Nothing here gets thrown away. Work that was abandoned or never built
        lives in Concepts and Unbuilt, with a note on why it stopped.
      </p>
      <button
        type="button"
        onClick={onOpenConcepts}
        className="mt-1 rounded-md border border-[var(--window-border)] px-3 py-1.5 text-2xs text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Open Concepts and Unbuilt
      </button>
    </div>
  );
}
