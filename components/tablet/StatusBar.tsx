"use client";

import { useEffect, useState } from "react";
import { Battery, Wifi } from "@/components/icons/Glyphs";
import { useTheme } from "@/lib/useTheme";
import { Moon, Sun } from "@/components/icons/Glyphs";

/** Time only, HH:mm, as iPadOS shows it. Null until mounted, like the desktop clock. */
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function StatusBar() {
  const now = useClock();
  const { theme, toggle } = useTheme();

  return (
    <div
      className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 text-xs"
      style={{ height: "var(--ipad-status-height)", color: "var(--foreground)" }}
    >
      <span className="font-semibold tabular-nums" suppressHydrationWarning>
        {now
          ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
          : ""}
      </span>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
          className="relative flex h-6 w-6 items-center justify-center after:absolute after:h-11 after:w-11 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        >
          {theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
        </button>
        <Wifi size={15} />
        <Battery size={19} level={0.72} />
      </div>
    </div>
  );
}
