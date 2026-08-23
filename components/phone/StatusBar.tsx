"use client";

import { useEffect, useState } from "react";
import { Battery, Wifi } from "@/components/icons/Glyphs";

/** Signal strength, drawn as four rising bars. Original, not an Apple asset. */
function Signal({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden focusable={false}>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={1 + i * 5}
          y={13 - i * 3.4}
          width="3.2"
          height={4 + i * 3.4}
          rx="1"
          fill="currentColor"
          opacity={i === 3 ? 0.35 : 1}
        />
      ))}
    </svg>
  );
}

export function StatusBar() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="relative z-50 flex shrink-0 items-center justify-between px-6 text-foreground"
      style={{ height: "var(--ios-status-height)" }}
    >
      <span className="w-16 text-sm font-semibold tabular-nums" suppressHydrationWarning>
        {now
          ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
          : ""}
      </span>

      {/* Dynamic island: a pill cutout, drawn rather than an Apple asset. */}
      <span
        aria-hidden
        className="absolute left-1/2 top-[11px] -translate-x-1/2 rounded-full bg-black"
        style={{
          width: "var(--ios-island-width)",
          height: "var(--ios-island-height)",
        }}
      />

      <span className="flex w-16 items-center justify-end gap-1.5">
        <Signal size={14} />
        <Wifi size={13} />
        <Battery size={17} level={0.72} />
      </span>
    </div>
  );
}
