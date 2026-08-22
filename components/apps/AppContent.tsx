"use client";

import { CaseStudyApp } from "./CaseStudyApp";
import { Finder } from "./Finder";
import { GetInfo } from "./GetInfo";
import { Notes } from "./Notes";
import { Terminal } from "./Terminal";
import { Trash } from "./Trash";
import type { OSProject } from "@/lib/osData";
import type { AppId } from "@/lib/useWindowManager";
import type { Folder } from "@/lib/schema";

export type AppSpec = {
  appId: AppId;
  title: string;
  payload?: Record<string, string>;
};

type Handlers = {
  onOpenCaseStudy: (project: OSProject) => void;
  onGetInfo: (project: OSProject) => void;
  onQuickLook: (project: OSProject) => void;
  onOpenFolder?: (folder: Folder) => void;
  /** Persists Finder's view mode onto the window that owns it. */
  onViewChange?: (view: "icon" | "list" | "gallery") => void;
};

/**
 * Renders an app's contents for a given spec. Shared by the desktop window
 * manager, the tablet shell and the phone shell so all three show the same app,
 * only the chrome around it differs.
 */
export function AppContent({
  spec,
  projects,
  aboutHtml,
  handlers,
}: {
  spec: AppSpec;
  projects: OSProject[];
  aboutHtml: string;
  handlers: Handlers;
}) {
  const project = projects.find((p) => p.slug === spec.payload?.slug);

  switch (spec.appId) {
    case "case-study":
      return project ? <CaseStudyApp project={project} /> : <Missing what="project" />;

    case "get-info":
      return project ? <GetInfo project={project} /> : <Missing what="project" />;

    case "finder":
      return (
        <Finder
          projects={projects}
          initialFolder={spec.payload?.folder as Folder | undefined}
          onOpen={handlers.onOpenCaseStudy}
          onGetInfo={handlers.onGetInfo}
          onQuickLook={handlers.onQuickLook}
          view={spec.payload?.view as "icon" | "list" | "gallery" | undefined}
          onViewChange={handlers.onViewChange}
        />
      );

    case "notes":
      return <Notes aboutHtml={aboutHtml} />;

    case "terminal":
      return <Terminal projects={projects} onOpen={handlers.onOpenCaseStudy} />;

    case "trash":
      return <Trash onOpenConcepts={() => handlers.onOpenFolder?.("concepts")} />;

    default:
      return <Missing what="app" />;
  }
}

function Missing({ what }: { what: string }) {
  return <p className="p-6 text-sm text-foreground-muted">Could not find that {what}.</p>;
}
