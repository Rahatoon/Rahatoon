import type { Metadata } from "next";
import Link from "next/link";
import { getCV } from "@/lib/cv";
import { getAllProjects } from "@/content/manifest";
import { formatYearRange } from "@/lib/projectFacts";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "CV",
  description: "Curriculum vitae for Raha Khodabakhshi.",
};

/**
 * "2022 to 2026". A comma was doing the job of a range and reading as two
 * separate years, and em dashes are out per the brief, so the range is spelled.
 */
function formatPeriod(start: string, end: string) {
  if (!end || end === start) return start;
  return `${start} to ${end}`;
}

export default function CVPage() {
  const cv = getCV();
  const selectedWork = getAllProjects()
    .filter((project) => project.isHero)
    .sort((a, b) => b.year - a.year);

  return (
    <main className="mx-auto max-w-[720px] px-6 py-16 text-foreground">
      <div className="print:hidden mb-8 flex items-center justify-between">
        <Link href="/" className="font-mono text-xs text-foreground-muted hover:text-accent">
          Back to Rahatoon
        </Link>
        <PrintButton />
      </div>

      <header className="mb-10">
        <h1 className="font-display text-4xl">{cv.name}</h1>
        <p className="mt-2 text-base text-foreground-muted">{cv.headline}</p>
        <p className="mt-3 font-mono text-xs text-foreground-muted">
          {cv.location} · <a href={`mailto:${cv.email}`}>{cv.email}</a>
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-4 font-mono text-xs">
          {cv.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} className="text-accent underline underline-offset-2">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <Section title="Summary">
        <p className="text-sm leading-relaxed">{cv.summary}</p>
      </Section>

      <Section title="Education">
        {cv.education.map((entry) => (
          <Entry
            key={`${entry.institution}-${entry.program}`}
            heading={entry.program}
            subheading={entry.institution}
            period={formatPeriod(entry.start, entry.end)}
            body={entry.note}
          />
        ))}
      </Section>

      <Section title="Experience">
        {cv.experience.map((entry) => (
          <Entry
            key={`${entry.organisation}-${entry.role}`}
            heading={entry.role}
            subheading={entry.organisation}
            period={formatPeriod(entry.start, entry.end)}
            body={entry.summary}
          />
        ))}
      </Section>

      <Section title="Selected work">
        {selectedWork.map((project) => (
          <Entry
            key={project.slug}
            heading={project.title}
            subheading={project.role}
            period={formatYearRange(project)}
            body={project.subtitle}
          />
        ))}
      </Section>

      <Section title="Awards">
        <ul className="space-y-1 text-sm">
          {cv.awards.map((award) => (
            <li key={`${award.title}-${award.project}`}>
              {award.title}, {award.project}, {award.year}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Skills">
        <p className="text-sm">
          <span className="text-foreground-muted">Tools: </span>
          {cv.skills.tools.join(", ")}
        </p>
        <p className="mt-1 text-sm">
          <span className="text-foreground-muted">Languages: </span>
          {cv.skills.languages.join(", ")}
        </p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 border-b border-[var(--window-border)] pb-1 font-mono text-xs uppercase tracking-widest text-foreground-muted">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Entry({
  heading,
  subheading,
  period,
  body,
}: {
  heading: string;
  subheading: string;
  period: string;
  body?: string;
}) {
  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-sm font-semibold">{heading}</h3>
        <span className="font-mono text-xs text-foreground-muted">{period}</span>
      </div>
      <p className="text-sm text-foreground-muted">{subheading}</p>
      {body && <p className="mt-1 text-sm">{body}</p>}
    </div>
  );
}
