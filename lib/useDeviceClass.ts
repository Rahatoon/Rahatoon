"use client";

import { useEffect, useState } from "react";

export type DeviceClass = "desktop" | "tablet" | "phone";

/** Breakpoints from the build spec: phone below 768, tablet to 1179, then desktop. */
const TABLET_MIN = 768;
const DESKTOP_MIN = 1180;

function readDeviceClass(): DeviceClass {
  const width = window.innerWidth;
  if (width < TABLET_MIN) return "phone";
  if (width < DESKTOP_MIN) return "tablet";
  return "desktop";
}

/**
 * Returns null until mounted. Callers render the plain document server side and
 * swap to the OS shell once the real viewport width is known, which keeps the
 * markup identical between server and client and leaves the content readable
 * with JavaScript disabled.
 */
export function useDeviceClass(): DeviceClass | null {
  const [deviceClass, setDeviceClass] = useState<DeviceClass | null>(null);

  useEffect(() => {
    const update = () => setDeviceClass(readDeviceClass());
    update();

    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return deviceClass;
}
