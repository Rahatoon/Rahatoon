"use client";

import { useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { Window } from "./Window";
import { CaseStudyApp } from "@/components/apps/CaseStudyApp";
import { useWindowManager } from "@/lib/useWindowManager";
import type { OSProject } from "@/lib/osData";

type Props = {
  projects: OSProject[];
};

export function WindowManager({ projects }: Props) {
  const { windows, focusedId, close, minimise, toggleZoom, cycle, open } =
    useWindowManager();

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
          const slug = focused.payload?.slug;
          if (!slug) break;
          const project = projects.find((p) => p.slug === slug);
          if (!project) break;
          open({
            appId: "get-info",
            title: `${project.title} Info`,
            payload: { slug },
            width: 320,
            height: 520,
            resizable: false,
          });
          break;
        }
        default:
          break;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [windows, focusedId, close, minimise, toggleZoom, cycle, open, projects]);

  return (
    <AnimatePresence>
      {windows.map((win, index) => (
        <Window
          key={win.id}
          window={win}
          zIndex={10 + index}
          focused={win.id === focusedId}
        >
          <WindowContent win={win} projects={projects} />
        </Window>
      ))}
    </AnimatePresence>
  );
}

function WindowContent({
  win,
  projects,
}: {
  win: { appId: string; payload?: Record<string, string> };
  projects: OSProject[];
}) {
  if (win.appId === "case-study") {
    const project = projects.find((p) => p.slug === win.payload?.slug);
    if (!project) {
      return <p className="p-6 text-sm text-foreground-muted">Project not found.</p>;
    }
    return <CaseStudyApp project={project} />;
  }

  return (
    <p className="p-6 text-sm text-foreground-muted">
      This app arrives in a later build phase.
    </p>
  );
}
