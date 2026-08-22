import Link from "next/link";
import { getAllProjects, FOLDER_LABELS, FOLDER_ORDER } from "@/content/manifest";
import { formatYearRange } from "@/lib/projectFacts";

/**
 * Temporary index. The real OS shell (Desktop / Tablet / Phone) replaces this
 * in build phase 3. It exists now so the phase 2 content routes are reachable
 * and reviewable.
 */
export default function Home() {
  const projects = getAllProjects();

  return (
    <main className="mx-auto max-w-[720px] px-6 py-16 text-foreground">
      <h1 className="font-display text-5xl">Rahatoon</h1>
      <p className="mt-3 text-base text-foreground-muted">
        Portfolio of Raha Khodabakhshi. The operating system shell is not built
        yet, this is the plain content layer underneath it.
      </p>
      <p className="mt-2 font-mono text-xs text-foreground-muted">
        {projects.length} projects ·{" "}
        <Link href="/cv" className="text-accent underline underline-offset-2">
          CV
        </Link>
      </p>

      {FOLDER_ORDER.map((folder) => {
        const inFolder = projects.filter(
          (project) => project.folder === folder || project.secondaryFolders?.includes(folder),
        );

        return (
          <section key={folder} className="mt-10">
            <h2 className="mb-3 border-b border-[var(--window-border)] pb-1 font-mono text-xs uppercase tracking-widest text-foreground-muted">
              {FOLDER_LABELS[folder]}
            </h2>
            <ul className="space-y-3">
              {inFolder.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/work/${project.slug}`}
                    className="text-sm font-semibold text-accent underline underline-offset-2"
                  >
                    {project.title}
                  </Link>
                  <span className="ml-2 font-mono text-xs text-foreground-muted">
                    {formatYearRange(project)}
                  </span>
                  <p className="text-sm text-foreground-muted">{project.subtitle}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
