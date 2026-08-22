import Link from "next/link";
import { FOLDER_LABELS, type Folder } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { formatYearRange } from "@/lib/projectFacts";

/**
 * The readable document underneath the OS shell.
 *
 * This is what the server renders, so search engines and anyone with
 * JavaScript disabled get the real index rather than an empty desktop. It is
 * also what tablet and phone widths show until those shells land in phases 7
 * and 8, which keeps the site usable at every width in the meantime.
 */
export function PlainIndex({ projects }: { projects: OSProject[] }) {
  return (
    <main className="mx-auto max-w-[720px] px-6 py-16 text-foreground">
      <h1 className="font-display text-5xl">Rahatoon</h1>
      <p className="mt-3 text-base text-foreground-muted">
        Portfolio of Raha Khodabakhshi: immersive installation, creative
        technology, brand identity and conceptual fashion.
      </p>
      <p className="mt-2 font-mono text-xs text-foreground-muted">
        {projects.length} projects ·{" "}
        <Link href="/cv" className="text-accent underline underline-offset-2">
          CV
        </Link>
      </p>

      {FOLDER_ORDER.map((folder: Folder) => {
        const inFolder = projects.filter(
          (project) =>
            project.folder === folder || project.secondaryFolders?.includes(folder),
        );
        if (inFolder.length === 0) return null;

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
