"use client";

import { useMemo } from "react";
import { MenuBar, type MenuCommands } from "./MenuBar";
import { Dock, type DockAppId } from "./Dock";
import { Wallpaper } from "./Wallpaper";
import { DesktopIcons, folderItem, type DesktopItem } from "./DesktopIcons";
import { WindowManager } from "@/components/window/WindowManager";
import { FOLDER_ORDER, type OSProject } from "@/lib/osData";
import { useWindowManager, type AppId } from "@/lib/useWindowManager";

type Props = {
  projects: OSProject[];
  aboutHtml: string;
};

/** Dock ids that map onto a real window, and the window each one opens. */
const DOCK_APPS: Partial<Record<DockAppId, { appId: AppId; title: string }>> = {
  finder: { appId: "finder", title: "Finder" },
  "case-studies": { appId: "finder", title: "Case Studies" },
  trash: { appId: "trash", title: "Trash" },
  notes: { appId: "notes", title: "Notes" },
  terminal: { appId: "terminal", title: "Terminal" },
};

export function Desktop({ projects, aboutHtml }: Props) {
  const {
    open,
    windows,
    focusedId,
    dockRects,
    openQuickLook,
    openTimeMachine,
    close,
    minimise,
    toggleZoom,
    bringAllToFront,
    setPayload,
  } = useWindowManager();

  const items: DesktopItem[] = useMemo(() => {
    const heroes: DesktopItem[] = projects
      .filter((project) => project.isHero)
      .map((project) => ({
        kind: "project",
        id: `project:${project.slug}`,
        slug: project.slug,
        title: project.title,
        subtitle: project.subtitle,
      }));

    const folders = FOLDER_ORDER.map((folder) =>
      folderItem(
        folder,
        projects.filter(
          (project) =>
            project.folder === folder || project.secondaryFolders?.includes(folder),
        ).length,
      ),
    );

    return [...heroes, ...folders];
  }, [projects]);

  const openItem = (item: DesktopItem) => {
    if (item.kind === "project") {
      const project = projects.find((p) => p.slug === item.slug);
      open({
        appId: "case-study",
        title: project?.title ?? item.title,
        payload: { slug: item.slug },
        width: 760,
        height: 560,
      });
      return;
    }
    open({
      appId: "finder",
      title: item.title,
      payload: { folder: item.folder },
      width: 820,
      height: 540,
    });
  };

  const getInfo = (item: DesktopItem) => {
    if (item.kind !== "project") return;
    const project = projects.find((p) => p.slug === item.slug);
    open({
      appId: "get-info",
      title: `${project?.title ?? item.title} Info`,
      payload: { slug: item.slug },
      width: 320,
      height: 520,
      resizable: false,
    });
  };

  // The frontmost window names the active app in the menu bar, as macOS does.
  const activeApp = useMemo(() => {
    const focused = windows.find((w) => w.id === focusedId);
    if (!focused) return "Finder";
    return focused.appId === "case-study" ? "Case Studies" : titleCase(focused.appId);
  }, [windows, focusedId]);

  // Time Machine follows the frontmost case study. With nothing open it falls
  // back to the first project that actually has iterations recorded, so the
  // dock icon never lands on an empty state by accident.
  const timeMachineTarget = useMemo(() => {
    const focused = windows.find((w) => w.id === focusedId);
    if (focused?.payload?.slug) return focused.payload.slug;
    const withIterations = projects.find((p) => p.iterations.length > 0);
    return withIterations?.slug ?? projects[0]?.slug ?? "";
  }, [windows, focusedId, projects]);

  // The menu bar drives the same operations as the shortcuts and the window
  // chrome. Anything that does not apply to the frontmost window is passed as
  // null and renders greyed out rather than silently doing nothing.
  const commands: MenuCommands = useMemo(() => {
    const focused = windows.find((w) => w.id === focusedId) ?? null;
    const focusedProject = focused?.payload?.slug
      ? projects.find((p) => p.slug === focused.payload?.slug)
      : undefined;
    const isFinder = focused?.appId === "finder";

    return {
      newFinderWindow: () =>
        open({ appId: "finder", title: "All Work", width: 820, height: 540 }),
      openAbout: () => open({ appId: "notes", title: "Notes" }),
      getInfo: focusedProject
        ? () =>
            open({
              appId: "get-info",
              title: `${focusedProject.title} Info`,
              payload: { slug: focusedProject.slug },
              width: 320,
              height: 540,
              resizable: false,
            })
        : null,
      closeWindow: focused ? () => close(focused.id) : null,
      minimiseWindow: focused ? () => minimise(focused.id) : null,
      zoomWindow: focused?.resizable ? () => toggleZoom(focused.id) : null,
      bringAllToFront: windows.length > 0 ? bringAllToFront : null,
      setFinderView:
        isFinder && focused ? (view) => setPayload(focused.id, { view }) : null,
      finderView: isFinder
        ? ((focused?.payload?.view as "icon" | "list" | "gallery") ?? "icon")
        : null,
    };
  }, [
    windows,
    focusedId,
    projects,
    open,
    close,
    minimise,
    toggleZoom,
    bringAllToFront,
    setPayload,
  ]);

  const runningDockApps = useMemo(() => {
    const running = new Set<DockAppId>();
    for (const win of windows) {
      if (win.appId === "case-study") running.add("case-studies");
      else if (win.appId === "finder") running.add("finder");
      else if (win.appId === "notes") running.add("notes");
      else if (win.appId === "terminal") running.add("terminal");
    }
    return Array.from(running);
  }, [windows]);

  return (
    <div className="fixed inset-0 overflow-hidden">
      <Wallpaper />
      <MenuBar activeApp={activeApp} commands={commands} />

      <main className="absolute inset-0 pt-6" aria-label="Desktop">
        <h1 className="sr-only">Rahatoon, portfolio of Raha Khodabakhshi</h1>
        <DesktopIcons
          items={items}
          onOpen={openItem}
          onGetInfo={getInfo}
          onQuickLook={(item) => {
            if (item.kind === "project") openQuickLook(item.slug);
          }}
        />
        <WindowManager projects={projects} aboutHtml={aboutHtml} />
      </main>

      <Dock
        runningApps={runningDockApps}
        onOpenApp={(id) => {
          if (id === "time-machine") {
            openTimeMachine(timeMachineTarget);
            return;
          }
          const app = DOCK_APPS[id];
          if (!app) return;
          open({ appId: app.appId, title: app.title });
        }}
        registerRect={(id, rect) => {
          const appId = id === "case-studies" ? "case-study" : id;
          dockRects.current.set(appId, rect);
        }}
      />
    </div>
  );
}

function titleCase(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
