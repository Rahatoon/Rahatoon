"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { MenuBar } from "./MenuBar";
import { Dock, type DockAppId } from "./Dock";
import { Wallpaper } from "./Wallpaper";
import { DesktopIcons, folderItem, type DesktopItem } from "./DesktopIcons";
import { FOLDER_ORDER } from "@/lib/osData";
import type { OSProject } from "@/lib/osData";

type Props = {
  projects: OSProject[];
};

export function Desktop({ projects }: Props) {
  const router = useRouter();
  const [runningApps] = useState<DockAppId[]>([]);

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

  // Windows arrive in phase 4. Until then opening a project goes to its real
  // route, which is the same content the window will show.
  const open = (item: DesktopItem) => {
    if (item.kind === "project") router.push(`/work/${item.slug}`);
  };

  return (
    <div className="fixed inset-0 overflow-hidden">
      <Wallpaper />
      <MenuBar activeApp="Finder" />

      <main className="absolute inset-0 pt-6" aria-label="Desktop">
        <h1 className="sr-only">Rahatoon, portfolio of Raha Khodabakhshi</h1>
        <DesktopIcons items={items} onOpen={open} />
      </main>

      <Dock runningApps={runningApps} />
    </div>
  );
}
