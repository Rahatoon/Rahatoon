"use client";

import { Desktop } from "./Desktop";
import { PlainIndex } from "./PlainIndex";
import { useDeviceClass } from "@/lib/useDeviceClass";
import { WindowManagerProvider } from "@/lib/useWindowManager";
import type { OSProject } from "@/lib/osData";

/**
 * Chooses the shell for the current device class.
 *
 * Before mount the device class is unknown, so this renders the plain document.
 * That is deliberate: it means the server output and the first client render
 * match exactly, and the readable index is what ships to crawlers and to
 * anyone without JavaScript.
 *
 * The tablet and phone shells arrive in phases 7 and 8. Until then those widths
 * keep the plain document, which is already responsive.
 */
export function Shell({
  projects,
  aboutHtml,
}: {
  projects: OSProject[];
  aboutHtml: string;
}) {
  const deviceClass = useDeviceClass();

  if (deviceClass === "desktop") {
    return (
      <WindowManagerProvider>
        <Desktop projects={projects} aboutHtml={aboutHtml} />
      </WindowManagerProvider>
    );
  }

  return <PlainIndex projects={projects} />;
}
