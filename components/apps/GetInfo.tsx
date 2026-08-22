"use client";

import { useState } from "react";
import { DocumentGlyph } from "@/components/icons/Glyphs";
import type { OSProject } from "@/lib/osData";
import { getProjectFacts, formatYearRange } from "@/lib/projectFacts";

/**
 * The Get Info panel.
 *
 * This is the app that answers the portfolio's real weakness: who did what.
 * Role, team and the explicit contribution line sit at the top, above tools,
 * outcomes and links, in a narrow non-resizable window with the disclosure
 * triangles of a macOS Get Info panel.
 */
export function GetInfo({ project }: { project: OSProject }) {
  const facts = getProjectFacts(project);
  const byLabel = (label: string) => facts.find((f) => f.label === label)?.value;

  return (
    <div className="flex flex-col gap-3 px-4 py-4 text-foreground">
      <header className="flex flex-col items-center gap-2 border-b border-[var(--window-border)] pb-4 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--window-border)] bg-surface-secondary">
          <DocumentGlyph size={30} />
        </span>
        <div>
          <p className="text-sm font-semibold">{project.title}</p>
          <p className="font-mono text-2xs text-foreground-muted">
            {formatYearRange(project)} · {byLabel("Status")}
          </p>
        </div>
      </header>

      <Section title="General" defaultOpen>
        <Row label="Kind" value={byLabel("Folder") ?? ""} />
        <Row label="Context" value={project.context} />
        <Row label="Duration" value={project.duration} />
        {project.client && <Row label="Client" value={project.client} />}
      </Section>

      <Section title="Role and contribution" defaultOpen>
        <Row label="Role" value={project.role} />
        <Row label="Team" value={project.team} />
        <Row label="My contribution" value={project.contribution} emphasis />
        {project.collaborators?.length ? (
          <Row label="Collaborators" value={project.collaborators.join(", ")} />
        ) : null}
      </Section>

      <Section title="Tools" defaultOpen>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.tools.map((tool) => (
            <span
              key={tool}
              className="rounded-full border border-[var(--window-border)] bg-surface-secondary px-2 py-0.5 text-2xs"
            >
              {tool}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Outcomes" defaultOpen>
        <ul className="list-disc space-y-1 pl-4 pt-1 text-2xs">
          {project.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      </Section>

      {project.links?.length ? (
        <Section title="Links" defaultOpen>
          <ul className="space-y-1 pt-1 text-2xs">
            {project.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-accent underline underline-offset-2"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}

function Section({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(Boolean(defaultOpen));

  return (
    <section className="border-b border-[var(--window-border)] pb-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 text-left text-2xs font-semibold uppercase tracking-widest text-foreground-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg
          width="9"
          height="9"
          viewBox="0 0 10 10"
          aria-hidden
          className={`transition-transform ${open ? "rotate-90" : ""}`}
        >
          <path d="M3 1l5 4-5 4z" fill="currentColor" />
        </svg>
        {title}
      </button>
      {open && <div className="mt-1.5">{children}</div>}
    </section>
  );
}

function Row({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div className="grid grid-cols-[92px_1fr] gap-2 py-0.5">
      <span className="text-right text-2xs text-foreground-muted">{label}:</span>
      <span className={`text-2xs ${emphasis ? "font-semibold" : ""}`}>{value}</span>
    </div>
  );
}
