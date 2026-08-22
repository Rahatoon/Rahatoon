"use client";

import { Desktop } from "./Desktop";
import { PlainIndex } from "./PlainIndex";
import { TabletShell } from "@/components/tablet/TabletShell";
import { PhoneShell } from "@/components/phone/PhoneShell";
import { useDeviceClass } from "@/lib/useDeviceClass";
import { WindowManagerProvider } from "@/lib/useWindowManager";
import type { OSProject } from "@/lib/osData";

/**
 * Chooses the shell for the current device class.
 *
 * Before mount the device class is unknown, so this renders the plain document.
 * That is deliberate: the server output and the first client render match
 * exactly, and the readable index is what ships to crawlers and to anyone
 * without JavaScript.
 *
 * All three shells share the window manager, because Quick Look and Time
 * Machine are common to every device class even though only the desktop has
 * draggable windows.
 */
export function Shell({
  projects,
  aboutHtml,
}: {
  projects: OSProject[];
  aboutHtml: string;
}) {
  const deviceClass = useDeviceClass();

  return (
    <WindowManagerProvider>
      {deviceClass === "desktop" ? (
        <Desktop projects={projects} aboutHtml={aboutHtml} />
      ) : deviceClass === "tablet" ? (
        <TabletShell projects={projects} aboutHtml={aboutHtml} />
      ) : deviceClass === "phone" ? (
        <PhoneShell projects={projects} aboutHtml={aboutHtml} />
      ) : (
        <PlainIndex projects={projects} />
      )}
    </WindowManagerProvider>
  );
}
