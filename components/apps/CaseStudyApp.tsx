"use client";

import Link from "next/link";
import type { OSProject } from "@/lib/osData";
import { CoverPreview } from "@/components/media/CoverPreview";
import { getProjectFacts, formatOutcome } from "@/lib/projectFacts";
import { useWindowManager } from "@/lib/useWindowManager";

/**
 * The case study reader inside the shell.
 *
 * The body comes from the same .mdx file the /work/[slug] route renders,
 * compiled to HTML at build time in content/manifest.ts, so opening a project
 * here and opening its URL directly show the same words.
 */
export function CaseStudyApp({
  project,
  variant = "window",
}: {
  project: OSProject;
  /** "phone" reads as an article: 17px body and a generous line height. */
  variant?: "window" | "phone";
}) {
  const phone = variant === "phone";
  const facts = getProjectFacts(project);
  const { openTimeMachine } = useWindowManager();

  return (
    <article
      className={`mx-auto max-w-[640px] text-foreground ${
        phone ? "px-5 pb-16 pt-2" : "px-7 py-8"
      }`}
    >
      <header className="mb-6">
        <p className="font-mono text-2xs uppercase tracking-widest text-foreground-muted">
          {facts.find((f) => f.label === "Folder")?.value}
        </p>
        {/* The phone's nav bar already carries the title as its large heading,
            so repeating it here read as a mistake and gave the view two h1s.
            A window's title bar is chrome, not a heading, so the window
            variant still needs one. */}
        {!phone && (
          <h1 className="mt-1.5 font-display text-4xl leading-tight">{project.title}</h1>
        )}
        <p className={`text-sm text-foreground-muted ${phone ? "mt-1" : "mt-2"}`}>
          {project.subtitle}
        </p>
      </header>

      <CoverPreview
        project={project}
        className="mb-8 aspect-video w-full rounded-lg border border-[var(--window-border)]"
        sizes={phone ? "100vw" : "640px"}
      />

      <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-[var(--window-border)] py-4">
        {facts.slice(0, 6).map((fact) => (
          <div key={fact.label}>
            <dt className="font-mono text-2xs uppercase tracking-widest text-foreground-muted">
              {fact.label}
            </dt>
            <dd className="mt-0.5 text-xs">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div
        className={`case-study-body ${phone ? "text-body leading-[1.6]" : "text-sm leading-[1.65]"}`}
        // Compiled at build time from content we author, never user input.
        dangerouslySetInnerHTML={{ __html: project.bodyHtml }}
      />

      <section className="mt-8">
        <h2 className="mb-2 text-base font-semibold">Outcomes</h2>
        <ul className="list-disc space-y-1 pl-5 text-xs">
          {project.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <div className="mb-2 flex items-baseline gap-3">
          <h2 className="text-base font-semibold">Iterations</h2>
          <button
            type="button"
            onClick={() => openTimeMachine(project.slug)}
            className="font-mono text-2xs text-accent underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Open in Time Machine
          </button>
        </div>
        {project.iterations.length === 0 ? (
          <p className="text-xs text-foreground-muted">
            No iterations recorded for this project yet.
          </p>
        ) : (
          <ol className="space-y-4 border-l border-[var(--window-border)] pl-5">
            {project.iterations.map((iteration) => (
              <li key={iteration.label}>
                <p className="font-mono text-2xs uppercase tracking-widest text-foreground-muted">
                  {iteration.date} · {formatOutcome(iteration.outcome)}
                </p>
                <p className="mt-0.5 text-xs font-semibold">{iteration.label}</p>
                <p className="mt-0.5 text-xs text-foreground-muted">{iteration.note}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="mt-8 border-t border-[var(--window-border)] pt-4">
        <Link
          href={`/work/${project.slug}`}
          className="font-mono text-2xs text-accent underline underline-offset-2"
        >
          Open the full page at /work/{project.slug}
        </Link>
      </footer>
    </article>
  );
}
