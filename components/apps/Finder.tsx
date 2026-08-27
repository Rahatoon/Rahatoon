"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DocumentGlyph,
  FolderGlyph,
  Search as SearchGlyph,
} from "@/components/icons/Glyphs";
import { FOLDER_LABELS, type Folder } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { useWindowDrag } from "@/components/window/Window";
import { FOLDER_TONES } from "@/components/icons/AppIcon";
import { FileIcon } from "@/components/icons/FileIcon";
import { CoverPreview } from "@/components/media/CoverPreview";
import { formatYearRange, formatStatus } from "@/lib/projectFacts";

type ViewMode = "icon" | "list" | "gallery";
type SortKey = "title" | "year" | "folder" | "role" | "status";
type Location = { kind: "favourite"; id: "all" | "recents" | "awarded" } | { kind: "folder"; folder: Folder };

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "icon", label: "Icon" },
  { id: "list", label: "List" },
  { id: "gallery", label: "Gallery" },
];

type Props = {
  projects: OSProject[];
  /** Folder the window was opened on, if any. */
  initialFolder?: Folder;
  onOpen: (project: OSProject) => void;
  onGetInfo: (project: OSProject) => void;
  onQuickLook: (project: OSProject) => void;
  /** View mode lives on the window when one owns it, so the View menu and the
   *  segmented control drive the same state. */
  view?: ViewMode;
  onViewChange?: (view: ViewMode) => void;
};

export function Finder({
  projects,
  initialFolder,
  onOpen,
  onGetInfo,
  onQuickLook,
  view: controlledView,
  onViewChange,
}: Props) {
  const [location, setLocation] = useState<Location>(
    initialFolder ? { kind: "folder", folder: initialFolder } : { kind: "favourite", id: "all" },
  );
  const [uncontrolledView, setUncontrolledView] = useState<ViewMode>("icon");
  const view = controlledView ?? uncontrolledView;
  const setView = onViewChange ?? setUncontrolledView;
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({
    key: "year",
    ascending: false,
  });
  const surfaceRef = useRef<HTMLDivElement>(null);

  const inLocation = useMemo(() => {
    if (location.kind === "folder") {
      return projects.filter(
        (p) => p.folder === location.folder || p.secondaryFolders?.includes(location.folder),
      );
    }
    if (location.id === "recents") {
      return [...projects].sort((a, b) => b.year - a.year).slice(0, 6);
    }
    if (location.id === "awarded") {
      // Anything with an award or an exhibition in its outcomes.
      return projects.filter((p) =>
        p.outcomes.some((o) => /award|nomination|exhibit/i.test(o)),
      );
    }
    return projects;
  }, [projects, location]);

  /** Live search across title, tools and role, as the spec asks. */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inLocation;
    return inLocation.filter((p) =>
      [p.title, p.role, p.subtitle, ...p.tools].join(" ").toLowerCase().includes(q),
    );
  }, [inLocation, query]);

  const sorted = useMemo(() => {
    const value = (p: OSProject): string | number => {
      switch (sort.key) {
        case "year":
          return p.year;
        case "folder":
          return FOLDER_LABELS[p.folder];
        case "role":
          return p.role;
        case "status":
          return p.status;
        default:
          return p.title;
      }
    };
    return [...filtered].sort((a, b) => {
      const av = value(a);
      const bv = value(b);
      const cmp = typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av).localeCompare(String(bv));
      return sort.ascending ? cmp : -cmp;
    });
  }, [filtered, sort]);

  const selectedProject = sorted.find((p) => p.slug === selected) ?? null;

  // Spacebar opens Quick Look on the selection, as in Finder.
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== " " || !selectedProject) return;
      const target = event.target as HTMLElement;
      if (target.tagName === "INPUT") return;
      event.preventDefault();
      onQuickLook(selectedProject);
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, onQuickLook]);

  // Null on the phone and tablet, where Finder is not in a window.
  const drag = useWindowDrag() ?? {};

  const locationLabel =
    location.kind === "folder"
      ? FOLDER_LABELS[location.folder]
      : location.id === "all"
        ? "All Work"
        : location.id === "recents"
          ? "Recents"
          : "Awarded";

  return (
    // The kit's `#01 Window Frame/Active/Sidebar`. The sidebar runs the full
    // height of the window and carries its left corners; the toolbar, its rule
    // and the path bar all live in the content column beside it. There is no
    // title bar, and the traffic lights sit on the sidebar, drawn by Window.
    <div ref={surfaceRef} tabIndex={-1} className="flex h-full min-h-0 outline-none">
      <div
        className="flex shrink-0 flex-col backdrop-blur-2xl"
        style={{
          width: "var(--sidebar-width)",
          background: "var(--sidebar-tint)",
          borderTopLeftRadius: "var(--window-radius)",
          borderBottomLeftRadius: "var(--window-radius)",
        }}
      >
        {/* The traffic lights' strip. Nothing else may sit here, and the rows
            below scroll under it rather than through it. It drags the window,
            as the empty top of a real sidebar does. */}
        <div
          aria-hidden
          data-sidebar-reserve
          className="shrink-0 cursor-default"
          style={{ height: "var(--sidebar-top-reserve)" }}
          {...drag}
        />
        <nav aria-label="Places" className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        <SidebarGroup label="Favourites">
          {(
            [
              { id: "all", label: "All Work" },
              { id: "recents", label: "Recents" },
              { id: "awarded", label: "Awarded" },
            ] as const
          ).map((fav) => (
            <SidebarItem
              key={fav.id}
              label={fav.label}
              active={location.kind === "favourite" && location.id === fav.id}
              onClick={() => setLocation({ kind: "favourite", id: fav.id })}
            />
          ))}
        </SidebarGroup>

        <SidebarGroup label="Folders">
          {FOLDER_ORDER.map((folder) => (
            <SidebarItem
              key={folder}
              label={FOLDER_LABELS[folder]}
              folder
              tint={FOLDER_TONES[folder][1]}
              active={location.kind === "folder" && location.folder === folder}
              onClick={() => setLocation({ kind: "folder", folder })}
            />
          ))}
        </SidebarGroup>
        </nav>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* The toolbar is the window's drag region, the way it is in macOS.
            A press on a control still reaches the control: a drag only begins
            once the pointer actually moves. */}
        <div
          {...drag}
          className="flex shrink-0 cursor-default items-center gap-3 border-b px-3"
          style={{
            height: "var(--toolbar-height)",
            borderColor: "var(--window-border)",
            background: "var(--titlebar)",
          }}
        >
          <div
            role="radiogroup"
            aria-label="View as"
            className="flex overflow-hidden rounded-md border border-[var(--window-border)]"
          >
            {VIEW_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={view === mode.id}
                onClick={() => setView(mode.id)}
                className={`flex h-[22px] items-center px-2.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                  view === mode.id
                    ? "bg-accent text-[var(--accent-contrast)]"
                    : "bg-transparent hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <label
            className="ml-auto flex items-center gap-1.5 rounded-md border border-[var(--window-border)] bg-surface px-2"
            style={{ height: "var(--toolbar-search-height)" }}
          >
            <SearchGlyph size={12} />
            <span className="sr-only">Search work</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, tools, role"
              className="w-44 bg-transparent text-xs outline-none placeholder:text-foreground-muted"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          {sorted.length === 0 ? (
            <p className="p-6 text-xs text-foreground-muted">
              Nothing here matches that search.
            </p>
          ) : view === "icon" ? (
            <IconView
              projects={sorted}
              selected={selected}
              onSelect={setSelected}
              onOpen={onOpen}
              onGetInfo={onGetInfo}
            />
          ) : view === "list" ? (
            <ListView
              projects={sorted}
              selected={selected}
              onSelect={setSelected}
              onOpen={onOpen}
              sort={sort}
              onSort={(key) =>
                setSort((prev) =>
                  prev.key === key
                    ? { key, ascending: !prev.ascending }
                    : { key, ascending: true },
                )
              }
            />
          ) : (
            <GalleryView
              projects={sorted}
              selected={selected ?? sorted[0]?.slug ?? null}
              onSelect={setSelected}
              onOpen={onOpen}
            />
          )}
        </div>

        <div
          className="flex shrink-0 items-center gap-1 border-t px-3 font-mono text-2xs text-foreground-muted"
          style={{
            height: "var(--path-bar-height)",
            borderColor: "var(--window-border)",
            background: "var(--titlebar)",
          }}
        >
          <span>Rahatoon</span>
          <span aria-hidden>›</span>
          <span>{locationLabel}</span>
          {selectedProject && (
            <>
              <span aria-hidden>›</span>
              <span className="text-foreground">{selectedProject.title}</span>
            </>
          )}
          <span className="ml-auto">{sorted.length} items</span>
        </div>
      </div>
    </div>
  );
}

function SidebarGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="px-2 pb-1 text-2xs font-semibold text-foreground-muted">
        {label}
      </p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function SidebarItem({
  label,
  active,
  folder,
  tint = "var(--color-accent)",
  onClick,
}: {
  label: string;
  active: boolean;
  folder?: boolean;
  /** The category's colour, so the sidebar matches the desktop. */
  tint?: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active || undefined}
        style={{ height: "var(--list-row-height)" }}
        className={`flex w-full items-center gap-1.5 rounded px-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
          active ? "bg-accent text-[var(--accent-contrast)]" : "hover:bg-black/5 dark:hover:bg-white/10"
        }`}
      >
        <span style={{ color: active ? "var(--accent-contrast)" : tint }}>
          {folder ? <FolderGlyph size={15} /> : <DocumentGlyph size={15} />}
        </span>
        <span className="truncate">{label}</span>
      </button>
    </li>
  );
}

function IconView({
  projects,
  selected,
  onSelect,
  onOpen,
  onGetInfo,
}: {
  projects: OSProject[];
  selected: string | null;
  onSelect: (slug: string) => void;
  onOpen: (project: OSProject) => void;
  onGetInfo: (project: OSProject) => void;
}) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 p-4">
      {projects.map((project) => (
        <li key={project.slug}>
          <button
            type="button"
            onClick={() => onSelect(project.slug)}
            onDoubleClick={() => onOpen(project)}
            onContextMenu={(event) => {
              event.preventDefault();
              onSelect(project.slug);
              onGetInfo(project);
            }}
            className={`flex w-full flex-col items-center gap-1.5 rounded-lg p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected === project.slug ? "bg-accent/30" : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            {/* The same document icon the desktop uses, tinted by folder, so a
                project looks like itself wherever it appears. */}
            <FileIcon kind="document" tone={FOLDER_TONES[project.folder]} size={48} />
            <span className="line-clamp-2 text-xs leading-tight">{project.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const COLUMNS: { key: SortKey; label: string; className: string }[] = [
  { key: "title", label: "Name", className: "w-[30%]" },
  { key: "year", label: "Year", className: "w-[10%]" },
  { key: "folder", label: "Folder", className: "w-[22%]" },
  { key: "role", label: "Role", className: "w-[26%]" },
  { key: "status", label: "Status", className: "w-[12%]" },
];

function ListView({
  projects,
  selected,
  onSelect,
  onOpen,
  sort,
  onSort,
}: {
  projects: OSProject[];
  selected: string | null;
  onSelect: (slug: string) => void;
  onOpen: (project: OSProject) => void;
  sort: { key: SortKey; ascending: boolean };
  onSort: (key: SortKey) => void;
}) {
  // table-fixed so the percentage column widths win and truncate actually
  // truncates. Under auto layout a truncated cell still demands its full
  // content width, which pushed Role and Status out past the window edge.
  return (
    <table className="w-full min-w-[620px] table-fixed border-collapse text-sm">
      <thead className="sticky top-0" style={{ background: "var(--titlebar)" }}>
        <tr>
          {COLUMNS.map((column) => (
            <th
              key={column.key}
              scope="col"
              aria-sort={
                sort.key === column.key
                  ? sort.ascending
                    ? "ascending"
                    : "descending"
                  : "none"
              }
              className={`${column.className} border-b border-[var(--window-border)] p-0 text-left font-semibold`}
            >
              <button
                type="button"
                onClick={() => onSort(column.key)}
                className="flex h-6 w-full items-center gap-1 px-3 text-left text-2xs hover:bg-black/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent dark:hover:bg-white/10"
              >
                {column.label}
                {sort.key === column.key && (
                  <span aria-hidden className="text-foreground-muted">
                    {sort.ascending ? "▲" : "▼"}
                  </span>
                )}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {projects.map((project) => (
          <tr
            key={project.slug}
            onClick={() => onSelect(project.slug)}
            onDoubleClick={() => onOpen(project)}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter") onOpen(project);
            }}
            aria-selected={selected === project.slug}
            style={{ height: "var(--list-row-height)" }}
            className={`cursor-default focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              selected === project.slug
                ? "bg-accent text-[var(--accent-contrast)]"
                : "odd:bg-black/[0.025] hover:bg-black/5 dark:odd:bg-white/[0.03] dark:hover:bg-white/10"
            }`}
          >
            <td className="truncate px-3">{project.title}</td>
            <td className="px-3 tabular-nums">{formatYearRange(project)}</td>
            <td className="truncate px-3">{FOLDER_LABELS[project.folder]}</td>
            <td className="truncate px-3">{project.role}</td>
            <td className="px-3">{formatStatus(project.status)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function GalleryView({
  projects,
  selected,
  onSelect,
  onOpen,
}: {
  projects: OSProject[];
  selected: string | null;
  onSelect: (slug: string) => void;
  onOpen: (project: OSProject) => void;
}) {
  const current = projects.find((p) => p.slug === selected) ?? projects[0];
  if (!current) return null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-5">
        <CoverPreview
          project={current}
          className="aspect-video w-full max-w-[460px] rounded-lg border border-[var(--window-border)]"
        />
        <div className="text-center">
          <button
            type="button"
            onClick={() => onOpen(current)}
            className="text-sm font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {current.title}
          </button>
          <p className="mt-0.5 text-2xs text-foreground-muted">{current.role}</p>
        </div>
      </div>

      <ul
        className="flex shrink-0 gap-2 overflow-x-auto border-t p-2"
        style={{ borderColor: "var(--window-border)", background: "var(--titlebar)" }}
      >
        {projects.map((project) => (
          <li key={project.slug}>
            <button
              type="button"
              onClick={() => onSelect(project.slug)}
              onDoubleClick={() => onOpen(project)}
              aria-current={project.slug === current.slug}
              title={project.title}
              className={`h-12 w-16 overflow-hidden rounded border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                project.slug === current.slug
                  ? "border-accent ring-2 ring-accent"
                  : "border-[var(--window-border)]"
              }`}
            >
              {/* A filmstrip of the covers themselves, which is what the
                  gallery view is for. */}
              <CoverPreview project={project} className="h-full w-full" sizes="64px" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
