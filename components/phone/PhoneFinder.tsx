"use client";

import { useMemo, useState } from "react";
import { ChevronRight, Search as SearchGlyph } from "@/components/icons/Glyphs";
import { FOLDER_LABELS, type Folder } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { formatYearRange } from "@/lib/projectFacts";

type Props = {
  projects: OSProject[];
  initialFolder?: Folder;
  onOpen: (project: OSProject) => void;
};

/**
 * Finder on the phone: a grouped list with section headers and chevrons, and a
 * search field that sits above the first section the way iOS pushes one down
 * from the top. No icon, list or gallery modes here, a phone wants one list.
 */
export function PhoneFinder({ projects, initialFolder, onOpen }: Props) {
  const [query, setQuery] = useState("");

  const scoped = useMemo(
    () =>
      initialFolder
        ? projects.filter(
            (p) => p.folder === initialFolder || p.secondaryFolders?.includes(initialFolder),
          )
        : projects,
    [projects, initialFolder],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter((p) =>
      [p.title, p.role, p.subtitle, ...p.tools].join(" ").toLowerCase().includes(q),
    );
  }, [scoped, query]);

  const groups = useMemo(() => {
    if (initialFolder) return [{ folder: initialFolder, items: filtered }];
    return FOLDER_ORDER.map((folder) => ({
      folder,
      items: filtered.filter(
        (p) => p.folder === folder || p.secondaryFolders?.includes(folder),
      ),
    })).filter((group) => group.items.length > 0);
  }, [filtered, initialFolder]);

  return (
    <div className="pb-10">
      <div className="px-4 pb-3 pt-1">
        <label className="flex items-center gap-2 rounded-xl border border-[var(--window-border)] bg-surface-secondary px-3 py-2.5">
          <SearchGlyph size={15} />
          <span className="sr-only">Search work</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, tools, role"
            className="w-full bg-transparent text-sm outline-none placeholder:text-foreground-muted"
          />
        </label>
      </div>

      {groups.length === 0 && (
        <p className="px-5 py-6 text-sm text-foreground-muted">
          Nothing here matches that search.
        </p>
      )}

      {groups.map((group) => (
        <section key={group.folder}>
          <h2 className="bg-surface-secondary px-5 py-1.5 text-2xs font-semibold uppercase tracking-widest text-foreground-muted">
            {FOLDER_LABELS[group.folder]}
          </h2>
          <ul>
            {group.items.map((project) => (
              <li key={project.slug} className="border-b border-[var(--window-border)] last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpen(project)}
                  className="flex min-h-[56px] w-full items-center gap-3 px-5 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{project.title}</span>
                    <span className="block truncate text-xs text-foreground-muted">
                      {formatYearRange(project)} · {project.role}
                    </span>
                  </span>
                  <span className="shrink-0 text-foreground-muted">
                    <ChevronRight size={15} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
