"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { StatusBar } from "./StatusBar";
import { HomeScreen } from "./HomeScreen";
import { AppView } from "./AppView";
import { PhoneFinder } from "./PhoneFinder";
import { GetInfoSheet } from "./GetInfoSheet";
import type { PhoneIcon } from "./types";
import type { AppSpec } from "@/components/apps/AppContent";
import { CaseStudyApp } from "@/components/apps/CaseStudyApp";
import { Notes } from "@/components/apps/Notes";
import { Terminal } from "@/components/apps/Terminal";
import { TimeMachine } from "@/components/apps/TimeMachine";
import { Wallpaper } from "@/components/os/Wallpaper";
import {
  DocumentGlyph,
  FinderGlyph,
  FolderGlyph,
  MailGlyph,
  NotesGlyph,
  TerminalGlyph,
  TimeMachineGlyph,
} from "@/components/icons/Glyphs";
import { FOLDER_LABELS, type Folder } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { CONTACT_EMAIL } from "@/content/links";
import { useWindowManager } from "@/lib/useWindowManager";
import { iosSpringboardTransition } from "@/lib/physics";

type Props = {
  projects: OSProject[];
  aboutHtml: string;
};

type Origin = { x: number; y: number } | null;

/**
 * The phone shell.
 *
 * iOS chrome, normal reading inside. There is no window management here at all:
 * tapping an icon springboards into a full screen app, and once inside, the
 * content is an ordinary vertically scrolling document.
 */
export function PhoneShell({ projects, aboutHtml }: Props) {
  const reduceMotion = useReducedMotion();
  const { timeMachineSlug, openTimeMachine, closeTimeMachine } = useWindowManager();

  const [app, setApp] = useState<AppSpec | null>(null);
  const [origin, setOrigin] = useState<Origin>(null);
  const [infoSlug, setInfoSlug] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const timeMachineTarget = useMemo(() => {
    if (app?.payload?.slug) return app.payload.slug;
    return projects.find((p) => p.iterations.length > 0)?.slug ?? projects[0]?.slug ?? "";
  }, [app, projects]);

  const launch = useCallback((icon: PhoneIcon, rect: DOMRect) => {
    if (icon.action) {
      icon.action();
      return;
    }
    if (!icon.spec) return;
    setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setApp(icon.spec);
  }, []);

  const pages: PhoneIcon[][] = useMemo(() => {
    const folders: PhoneIcon[] = FOLDER_ORDER.map((folder) => ({
      id: `folder:${folder}`,
      label: FOLDER_LABELS[folder],
      Glyph: FolderGlyph,
      spec: { appId: "finder", title: FOLDER_LABELS[folder], payload: { folder } },
    }));

    const utilities: PhoneIcon[] = [
      {
        id: "notes",
        label: "Notes",
        Glyph: NotesGlyph,
        spec: { appId: "notes", title: "Notes" },
      },
      {
        id: "terminal",
        label: "Terminal",
        Glyph: TerminalGlyph,
        spec: { appId: "terminal", title: "Terminal" },
      },
      {
        id: "time-machine",
        label: "Time Machine",
        Glyph: TimeMachineGlyph,
        action: () => openTimeMachine(timeMachineTarget),
      },
      { id: "cv", label: "CV", Glyph: DocumentGlyph, href: "/cv" },
    ];

    return [folders, utilities];
  }, [openTimeMachine, timeMachineTarget]);

  const dock: PhoneIcon[] = useMemo(
    () => [
      {
        id: "finder",
        label: "Finder",
        Glyph: FinderGlyph,
        spec: { appId: "finder", title: "All Work" },
      },
      {
        id: "case-studies",
        label: "Case Studies",
        Glyph: DocumentGlyph,
        spec: { appId: "finder", title: "Case Studies" },
      },
      {
        id: "notes-dock",
        label: "Notes",
        Glyph: NotesGlyph,
        spec: { appId: "notes", title: "Notes" },
      },
      {
        id: "contact",
        label: "Contact",
        Glyph: MailGlyph,
        href: `mailto:${CONTACT_EMAIL}`,
      },
    ],
    [],
  );

  const goHome = useCallback(() => setApp(null), []);

  const infoProject = projects.find((p) => p.slug === infoSlug) ?? null;
  const timeMachineProject = projects.find((p) => p.slug === timeMachineSlug) ?? null;

  const renderApp = (spec: AppSpec) => {
    const project = projects.find((p) => p.slug === spec.payload?.slug);

    switch (spec.appId) {
      case "finder":
        return (
          <PhoneFinder
            projects={projects}
            initialFolder={spec.payload?.folder as Folder | undefined}
            onOpen={(p) =>
              setApp({ appId: "case-study", title: p.title, payload: { slug: p.slug } })
            }
          />
        );
      case "case-study":
        return project ? (
          <>
            <div className="px-5 pb-1 pt-1">
              <button
                type="button"
                onClick={() => setInfoSlug(project.slug)}
                className="rounded-full border border-[var(--window-border)] px-3 py-1.5 text-xs text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Get Info
              </button>
            </div>
            <CaseStudyApp project={project} variant="phone" />
          </>
        ) : null;
      case "notes":
        return <Notes aboutHtml={aboutHtml} />;
      case "terminal":
        return <div className="h-[70vh]"><Terminal projects={projects} onOpen={(p) =>
          setApp({ appId: "case-study", title: p.title, payload: { slug: p.slug } })
        } /></div>;
      default:
        return null;
    }
  };

  return (
    <div ref={rootRef} className="fixed inset-0 overflow-hidden">
      <Wallpaper />

      {/* The status bar floats over whatever is on screen, as it does on iOS.
          An open app runs underneath it rather than starting below it. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-50">
        <div className="pointer-events-auto">
          <StatusBar />
        </div>
      </div>

      <main className="absolute inset-0 flex flex-col" aria-label="Home screen">
        <h1 className="sr-only">Rahatoon, portfolio of Raha Khodabakhshi</h1>

        <div
          className="flex min-h-0 flex-1 flex-col"
          style={{ paddingTop: "var(--ios-status-height)", paddingBottom: 24 }}
        >
          <HomeScreen pages={pages} dock={dock} onLaunch={launch} />
        </div>

        <AnimatePresence>
          {app && (
            <motion.div
              key={`${app.appId}-${app.payload?.slug ?? app.payload?.folder ?? ""}`}
              className="absolute inset-0 z-40 flex flex-col overflow-hidden"
              style={{ background: "var(--surface)" }}
              // Springboard zoom out of, and back into, the icon tapped.
              initial={
                reduceMotion || !origin
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.16,
                      x: origin.x - window.innerWidth / 2,
                      y: origin.y - window.innerHeight / 2,
                    }
              }
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={
                reduceMotion || !origin
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : {
                      opacity: 0,
                      scale: 0.16,
                      x: origin.x - window.innerWidth / 2,
                      y: origin.y - window.innerHeight / 2,
                    }
              }
              transition={reduceMotion ? { duration: 0.12 } : iosSpringboardTransition}
            >
              <AppView
                title={app.title}
                onBack={goHome}
                scrollBackground={
                  app.appId === "finder" ? "var(--ios-grouped-bg)" : "var(--surface)"
                }
              >
                {renderApp(app)}
              </AppView>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {infoProject && (
            <GetInfoSheet project={infoProject} onClose={() => setInfoSlug(null)} />
          )}
        </AnimatePresence>
      </main>

      <div className="absolute inset-x-0 bottom-0 z-50">
        <HomeIndicator onHome={goHome} active={Boolean(app)} />
      </div>

      <AnimatePresence>
        {timeMachineProject && (
          <TimeMachine project={timeMachineProject} onClose={closeTimeMachine} />
        )}
      </AnimatePresence>
    </div>
  );
}

function HomeIndicator({ onHome, active }: { onHome: () => void; active: boolean }) {
  const startY = useRef<number | null>(null);

  return (
    <div
      className="relative flex items-end justify-center"
      style={{
        height: "var(--ios-home-indicator-area)",
        paddingBottom: "var(--ios-home-indicator-inset)",
      }}
      onPointerDown={(event) => {
        startY.current = event.clientY;
      }}
      onPointerUp={(event) => {
        if (active && startY.current !== null && startY.current - event.clientY > 20) onHome();
        startY.current = null;
      }}
    >
      <button
        type="button"
        onClick={() => active && onHome()}
        aria-label="Return to home screen"
        disabled={!active}
        style={{
          width: "var(--ios-home-indicator-width)",
          height: "var(--ios-home-indicator-height)",
        }}
        className="rounded-full bg-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:opacity-40"
      />
    </div>
  );
}
