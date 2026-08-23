"use client";

import Image from "next/image";
import type { OSProject } from "@/lib/osData";

type Props = {
  project: OSProject;
  /** Sizing and border classes for the frame. It supplies its own position. */
  className?: string;
  sizes?: string;
};

/**
 * The cover as the OS shell's preview panes show it. Falls back to a labelled
 * dashed box when the file is not on disk, the same way AssetImage does on the
 * plain routes, so a project without photography still reads as deliberate
 * rather than broken.
 */
export function CoverPreview({
  project,
  className = "",
  sizes = "(max-width: 768px) 100vw, 480px",
}: Props) {
  if (!project.coverExists) {
    return (
      <div
        role="img"
        aria-label={project.cover.alt}
        className={`flex items-center justify-center border-dashed bg-surface-secondary ${className}`}
      >
        <span className="px-4 text-center font-mono text-2xs text-foreground-muted">
          {project.cover.alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface-secondary ${className}`}>
      <Image
        src={project.cover.src}
        alt={project.cover.alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}
