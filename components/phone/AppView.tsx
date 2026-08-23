"use client";

import { useRef, useState } from "react";
import { ChevronRight } from "@/components/icons/Glyphs";

type Props = {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
  /** Background for the scrolling region. Finder's grouped list is not the plain surface. */
  scrollBackground?: string;
};

/**
 * An open app on the phone: a large title that collapses into a compact nav bar
 * as the content scrolls, with a back chevron top left. Exactly the iOS
 * pattern, and the reason the phone shell drops window management entirely:
 * once you are inside, this is a normal scrolling document.
 */
export function AppView({
  title,
  onBack,
  children,
  scrollBackground = "var(--surface)",
}: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: "var(--surface)" }}>
      <header
        className="shrink-0 border-b px-4 pb-2 backdrop-blur-xl transition-colors"
        style={{
          paddingTop: "var(--ios-status-height)",
          borderColor: collapsed ? "var(--window-border)" : "transparent",
          background: "var(--titlebar)",
        }}
      >
        <div className="flex items-center gap-1" style={{ height: "var(--ios-navbar-height)" }}>
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to home screen"
            className="-ml-2 flex h-11 w-11 items-center justify-center text-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            <span className="rotate-180">
              <ChevronRight size={18} />
            </span>
          </button>

          {/* The compact title fades in only once the large one has scrolled away. */}
          <span
            className={`min-w-0 flex-1 truncate text-center text-[17px] font-semibold transition-opacity duration-150 ${
              collapsed ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={!collapsed}
          >
            {title}
          </span>
          <span aria-hidden className="h-11 w-11 shrink-0" />
        </div>

        {!collapsed && (
          <h1
            className="truncate px-1 pb-1 font-bold"
            style={{ fontSize: "var(--ios-large-title)", lineHeight: 1.2 }}
          >
            {title}
          </h1>
        )}
      </header>

      <div
        ref={scrollRef}
        onScroll={(event) => setCollapsed(event.currentTarget.scrollTop > 24)}
        // The background sits on the scroller, not on the app inside it, so a
        // short list still paints to the foot of the screen and the bottom
        // padding that clears the home indicator is the same colour.
        style={{ background: scrollBackground, paddingBottom: "calc(var(--ios-home-indicator-area) + 8px)" }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {children}
      </div>
    </div>
  );
}
