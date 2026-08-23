"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { StatusBar } from "./StatusBar";
import { TabletDock, type TabletDockApp } from "./TabletDock";
import { SplitView } from "./SplitView";
import { AppContent, type AppSpec } from "@/components/apps/AppContent";
import { QuickLook } from "@/components/apps/QuickLook";
import { TimeMachine } from "@/components/apps/TimeMachine";
import { Wallpaper } from "@/components/os/Wallpaper";
import {
  DocumentGlyph,
  FolderGlyph,
  NotesGlyph,
  TerminalGlyph,
  TimeMachineGlyph,
  FinderGlyph,
} from "@/components/icons/Glyphs";
import { FOLDER_LABELS } from "@/lib/schema";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { useWindowManager } from "@/lib/useWindowManager";
import { iosSpringboardTransition } from "@/lib/physics";

type Props = {
  projects: OSProject[];
  aboutHtml: string;
};

type HomeIcon = {
  id: string;
  label: string;
  /** Either an app to launch, or a custom action such as Time Machine. */
  spec?: AppSpec;
  action?: () => void;
  Glyph: (props: { size?: number; className?: string }) => React.ReactElement;
};

/** Where an app was launched from, so it can zoom back into its icon. */
type Origin = { x: number; y: number; size: number } | null;

export function TabletShell({ projects, aboutHtml }: Props) {
  const reduceMotion = useReducedMotion();
  const {
    quickLookSlug,
    openQuickLook,
    closeQuickLook,
    timeMachineSlug,
    openTimeMachine,
    closeTimeMachine,
  } = useWindowManager();

  const [primary, setPrimary] = useState<AppSpec | null>(null);
  const [secondary, setSecondary] = useState<AppSpec | null>(null);
  const [origin, setOrigin] = useState<Origin>(null);
  const originsRef = useRef(new Map<string, DOMRect>());

  // Time Machine follows the open case study, else the first project that has
  // iterations recorded, so the icon never lands on an empty state by accident.
  const timeMachineTarget = useMemo(() => {
    if (primary?.payload?.slug) return primary.payload.slug;
    return projects.find((p) => p.iterations.length > 0)?.slug ?? projects[0]?.slug ?? "";
  }, [primary, projects]);

  const icons: HomeIcon[] = useMemo(() => {
    const folders: HomeIcon[] = FOLDER_ORDER.map((folder) => ({
      id: `folder:${folder}`,
      label: FOLDER_LABELS[folder],
      Glyph: FolderGlyph,
      spec: {
        appId: "finder",
        title: FOLDER_LABELS[folder],
        payload: { folder },
      },
    }));

    return [
      ...folders,
      {
        id: "all-work",
        label: "All Work",
        Glyph: FinderGlyph,
        spec: { appId: "finder", title: "All Work" },
      },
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
    ];
  }, [openTimeMachine, timeMachineTarget]);

  const dockApps: TabletDockApp[] = useMemo(
    () => [
      { id: "all-work", label: "All Work", Glyph: FinderGlyph, spec: { appId: "finder", title: "All Work" } },
      { id: "case-studies", label: "Case Studies", Glyph: DocumentGlyph, spec: { appId: "finder", title: "Case Studies" } },
      { id: "notes", label: "Notes", Glyph: NotesGlyph, spec: { appId: "notes", title: "Notes" } },
      { id: "terminal", label: "Terminal", Glyph: TerminalGlyph, spec: { appId: "terminal", title: "Terminal" } },
    ],
    [],
  );

  const launch = useCallback((spec: AppSpec, id: string) => {
    const rect = originsRef.current.get(id);
    setOrigin(
      rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, size: rect.width }
        : null,
    );
    setPrimary(spec);
    setSecondary(null);
  }, []);

  const goHome = useCallback(() => {
    setPrimary(null);
    setSecondary(null);
  }, []);

  const handlers = useMemo(
    () => ({
      onOpenCaseStudy: (project: OSProject) =>
        setPrimary({
          appId: "case-study" as const,
          title: project.title,
          payload: { slug: project.slug },
        }),
      onGetInfo: (project: OSProject) =>
        setSecondary({
          appId: "get-info" as const,
          title: `${project.title} Info`,
          payload: { slug: project.slug },
        }),
      onQuickLook: (project: OSProject) => openQuickLook(project.slug),
    }),
    [openQuickLook],
  );

  const quickLookProject = projects.find((p) => p.slug === quickLookSlug) ?? null;
  const timeMachineProject = projects.find((p) => p.slug === timeMachineSlug) ?? null;

  const renderApp = (spec: AppSpec) => (
    <AppContent
      spec={spec}
      projects={projects}
      aboutHtml={aboutHtml}
      handlers={handlers}
    />
  );

  return (
    <div className="fixed inset-0 overflow-hidden">
      <Wallpaper />
      <StatusBar />

      <main
        className="absolute inset-x-0 bottom-0"
        style={{ top: "var(--ipad-status-height)" }}
        aria-label="Home"
      >
        <h1 className="sr-only">Rahatoon, portfolio of Raha Khodabakhshi</h1>

        {/* Home screen sits underneath, so an app closing reveals it again. */}
        <ul className="grid grid-cols-6 gap-x-4 gap-y-6 px-8 pt-6">
          {icons.map((icon) => (
            <li key={icon.id}>
              <button
                type="button"
                ref={(el) => {
                  if (el) originsRef.current.set(icon.id, el.getBoundingClientRect());
                }}
                onClick={() => {
                  if (icon.action) icon.action();
                  else if (icon.spec) launch(icon.spec, icon.id);
                }}
                className="flex w-full flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {/* 22% corner radius squircle, and a 60px touch target. */}
                <span
                  className="flex h-[60px] w-[60px] items-center justify-center border border-white/25 bg-white/25 text-[#16303c] shadow-md backdrop-blur-md dark:bg-white/20 dark:text-white"
                  style={{ borderRadius: "22%" }}
                >
                  <icon.Glyph size={28} />
                </span>
                <span className="line-clamp-2 text-center text-2xs leading-tight text-[#12242e] [text-shadow:0_1px_2px_rgba(255,255,255,0.8)] dark:text-white dark:[text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
                  {icon.label}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <AnimatePresence>
          {primary && (
            <motion.div
              key="app"
              // Ends above the dock rather than running under it, so an app's
              // own bottom chrome (Finder's path bar) is never covered.
              className="absolute inset-x-0 top-0 overflow-hidden rounded-2xl"
              style={{
                bottom: "var(--ipad-dock-reserve)",
                background: "var(--surface)",
              }}
              // Zooms out of, and back into, the icon that launched it.
              initial={
                reduceMotion || !origin
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.12,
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
                      scale: 0.12,
                      x: origin.x - window.innerWidth / 2,
                      y: origin.y - window.innerHeight / 2,
                    }
              }
              transition={reduceMotion ? { duration: 0.12 } : iosSpringboardTransition}
            >
              {secondary ? (
                <SplitView
                  primary={renderApp(primary)}
                  secondary={renderApp(secondary)}
                  secondaryTitle={secondary.title}
                  onCloseSecondary={() => setSecondary(null)}
                />
              ) : (
                <div className="h-full overflow-auto">{renderApp(primary)}</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <TabletDock
        apps={dockApps}
        onLaunch={launch}
        onDropRight={(spec) => {
          if (primary) setSecondary(spec);
          else setPrimary(spec);
        }}
        registerRect={(id, rect) => originsRef.current.set(id, rect)}
      />

      {/* Home indicator: swipe up from the bottom edge to close the app. */}
      {primary && <HomeIndicator onHome={goHome} />}

      <AnimatePresence>
        {quickLookProject && (
          <QuickLook
            project={quickLookProject}
            onClose={closeQuickLook}
            onOpen={() => {
              handlers.onOpenCaseStudy(quickLookProject);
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
    </div>
  );
}

function HomeIndicator({ onHome }: { onHome: () => void }) {
  const startY = useRef<number | null>(null);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex items-end justify-center"
      style={{
        height: "var(--ios-home-indicator-area)",
        paddingBottom: "var(--ios-home-indicator-inset)",
      }}
      onPointerDown={(event) => {
        startY.current = event.clientY;
      }}
      onPointerUp={(event) => {
        if (startY.current !== null && startY.current - event.clientY > 24) onHome();
        startY.current = null;
      }}
    >
      <button
        type="button"
        onClick={onHome}
        aria-label="Return to home screen"
        style={{
          width: "var(--ios-home-indicator-width)",
          height: "var(--ios-home-indicator-height)",
        }}
        className="rounded-full bg-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      />
    </div>
  );
}
