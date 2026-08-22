"use client";

import { useCallback, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { Window } from "./Window";
import { AppContent } from "@/components/apps/AppContent";
import { QuickLook } from "@/components/apps/QuickLook";
import { TimeMachine } from "@/components/apps/TimeMachine";
import { useWindowManager } from "@/lib/useWindowManager";
import type { OSProject } from "@/lib/osData";
import { FOLDER_LABELS } from "@/lib/schema";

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
    setPayload,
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

  const openFolder = useCallback(
    (folder: string, title: string) =>
      open({ appId: "finder", title, payload: { folder }, width: 820, height: 540 }),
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

      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        open({ appId: "finder", title: "All Work", width: 820, height: 540 });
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
        // Finder view modes, which live on the focused window's payload.
        case "1":
        case "2":
        case "3": {
          if (focused.appId !== "finder") break;
          event.preventDefault();
          const view = { "1": "icon", "2": "list", "3": "gallery" }[event.key];
          if (view) setPayload(focused.id, { view });
          break;
        }
        default:
          break;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [windows, focusedId, close, minimise, cycle, projects, openGetInfo, open, setPayload]);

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
            <AppContent
              spec={win}
              projects={projects}
              aboutHtml={aboutHtml}
              handlers={{
                onOpenCaseStudy: openCaseStudy,
                onGetInfo: openGetInfo,
                onQuickLook: (project) => openQuickLook(project.slug),
                onOpenFolder: (folder) => openFolder(folder, FOLDER_LABELS[folder]),
                onViewChange: (view) => setPayload(win.id, { view }),
              }}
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
