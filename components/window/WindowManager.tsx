"use client";

import { useCallback, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { Window } from "./Window";
import { CaseStudyApp } from "@/components/apps/CaseStudyApp";
import { Finder } from "@/components/apps/Finder";
import { GetInfo } from "@/components/apps/GetInfo";
import { Notes } from "@/components/apps/Notes";
import { Terminal } from "@/components/apps/Terminal";
import { QuickLook } from "@/components/apps/QuickLook";
import { TimeMachine } from "@/components/apps/TimeMachine";
import { useWindowManager, type WindowInstance } from "@/lib/useWindowManager";
import type { OSProject } from "@/lib/osData";
import type { Folder } from "@/lib/schema";

type Props = {
  projects: OSProject[];
  aboutHtml: string;
};

export function WindowManager({ projects, aboutHtml }: Props) {
  const {
    windows,
    focusedId,
    close,
    minimise,
    cycle,
    open,
    quickLookSlug,
    openQuickLook,
    closeQuickLook,
    timeMachineSlug,
    closeTimeMachine,
  } = useWindowManager();

  const openCaseStudy = useCallback(
    (project: OSProject) =>
      open({
        appId: "case-study",
        title: project.title,
        payload: { slug: project.slug },
        width: 760,
        height: 560,
      }),
    [open],
  );

  const openGetInfo = useCallback(
    (project: OSProject) =>
      open({
        appId: "get-info",
        title: `${project.title} Info`,
        payload: { slug: project.slug },
        width: 320,
        height: 540,
        resizable: false,
      }),
    [open],
  );

  // Window keyboard shortcuts. Meta on macOS, Control elsewhere, so the same
  // bindings work on a PC keyboard.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      if (event.key === "`") {
        event.preventDefault();
        cycle();
        return;
      }

      if (!focusedId) return;
      const focused = windows.find((w) => w.id === focusedId);
      if (!focused) return;

      switch (event.key.toLowerCase()) {
        case "w":
          event.preventDefault();
          close(focusedId);
          break;
        case "m":
          event.preventDefault();
          minimise(focusedId);
          break;
        case "i": {
          event.preventDefault();
          const project = projects.find((p) => p.slug === focused.payload?.slug);
          if (project) openGetInfo(project);
          break;
        }
        default:
          break;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [windows, focusedId, close, minimise, cycle, projects, openGetInfo]);

  const quickLookProject = projects.find((p) => p.slug === quickLookSlug) ?? null;
  const timeMachineProject = projects.find((p) => p.slug === timeMachineSlug) ?? null;

  return (
    <>
      <AnimatePresence>
        {windows.map((win, index) => (
          <Window
            key={win.id}
            window={win}
            zIndex={10 + index}
            focused={win.id === focusedId}
          >
            <WindowContent
              win={win}
              projects={projects}
              aboutHtml={aboutHtml}
              onOpenCaseStudy={openCaseStudy}
              onGetInfo={openGetInfo}
              onQuickLook={(project) => openQuickLook(project.slug)}
            />
          </Window>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {quickLookProject && (
          <QuickLook
            project={quickLookProject}
            onClose={closeQuickLook}
            onOpen={() => {
              openCaseStudy(quickLookProject);
              closeQuickLook();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {timeMachineProject && (
          <TimeMachine project={timeMachineProject} onClose={closeTimeMachine} />
        )}
      </AnimatePresence>
    </>
  );
}

function WindowContent({
  win,
  projects,
  aboutHtml,
  onOpenCaseStudy,
  onGetInfo,
  onQuickLook,
}: {
  win: WindowInstance;
  projects: OSProject[];
  aboutHtml: string;
  onOpenCaseStudy: (project: OSProject) => void;
  onGetInfo: (project: OSProject) => void;
  onQuickLook: (project: OSProject) => void;
}) {
  const project = projects.find((p) => p.slug === win.payload?.slug);

  switch (win.appId) {
    case "case-study":
      return project ? (
        <CaseStudyApp project={project} />
      ) : (
        <Missing what="project" />
      );

    case "get-info":
      return project ? <GetInfo project={project} /> : <Missing what="project" />;

    case "finder":
      return (
        <Finder
          projects={projects}
          initialFolder={win.payload?.folder as Folder | undefined}
          onOpen={onOpenCaseStudy}
          onGetInfo={onGetInfo}
          onQuickLook={onQuickLook}
        />
      );

    case "notes":
      return <Notes aboutHtml={aboutHtml} />;

    case "terminal":
      return <Terminal projects={projects} onOpen={onOpenCaseStudy} />;

    default:
      return <Missing what="app" />;
  }
}

function Missing({ what }: { what: string }) {
  return <p className="p-6 text-sm text-foreground-muted">Could not find that {what}.</p>;
}
