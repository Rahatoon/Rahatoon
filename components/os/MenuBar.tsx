"use client";

import { useState } from "react";
import { Menu, type MenuItem } from "./Menu";
import { Clock } from "./Clock";
import { Battery, Moon, Rosette, Sun, Wifi } from "@/components/icons/Glyphs";
import { useTheme } from "@/lib/useTheme";
import { CONTACT_EMAIL } from "@/content/links";

export type MenuCommands = {
  newFinderWindow: () => void;
  openAbout: () => void;
  /** Null when the frontmost window has no project behind it. */
  getInfo: (() => void) | null;
  closeWindow: (() => void) | null;
  minimiseWindow: (() => void) | null;
  zoomWindow: (() => void) | null;
  bringAllToFront: (() => void) | null;
  /** Null unless the frontmost window is a Finder. */
  setFinderView: ((view: "icon" | "list" | "gallery") => void) | null;
  finderView: "icon" | "list" | "gallery" | null;
};

type Props = {
  /** Name of the frontmost app, shown in semibold next to the rosette. */
  activeApp: string;
  commands: MenuCommands;
};

export function MenuBar({ activeApp, commands }: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const { theme, preference, setPreference, toggle } = useTheme();

  const close = () => setOpenMenu(null);
  const menuProps = (id: string) => ({
    open: openMenu === id,
    barActive: openMenu !== null,
    onOpen: () => setOpenMenu(id),
    onClose: close,
  });

  // Items are greyed out when they do not apply to what is currently open,
  // rather than hidden, so the menus stay honest about the shell's state.
  const rosetteItems: MenuItem[] = [
    { kind: "item", label: "About This Portfolio", onSelect: commands.openAbout },
    { kind: "separator" },
    { kind: "item", label: "Download CV", href: "/cv" },
    { kind: "item", label: "Contact", href: `mailto:${CONTACT_EMAIL}`, external: true },
  ];

  const appItems: MenuItem[] = [
    { kind: "item", label: `About ${activeApp}`, disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Settings", shortcut: "⌘,", disabled: true },
    { kind: "separator" },
    { kind: "item", label: `Hide ${activeApp}`, shortcut: "⌘H", disabled: true },
  ];

  const fileItems: MenuItem[] = [
    {
      kind: "item",
      label: "New Finder Window",
      shortcut: "⌘N",
      onSelect: commands.newFinderWindow,
    },
    { kind: "separator" },
    {
      kind: "item",
      label: "Get Info",
      shortcut: "⌘I",
      disabled: !commands.getInfo,
      onSelect: () => commands.getInfo?.(),
    },
    { kind: "separator" },
    {
      kind: "item",
      label: "Close Window",
      shortcut: "⌘W",
      disabled: !commands.closeWindow,
      onSelect: () => commands.closeWindow?.(),
    },
  ];

  const editItems: MenuItem[] = [
    { kind: "item", label: "Undo", shortcut: "⌘Z", disabled: true },
    { kind: "item", label: "Redo", shortcut: "⇧⌘Z", disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Cut", shortcut: "⌘X", disabled: true },
    { kind: "item", label: "Copy", shortcut: "⌘C", disabled: true },
    { kind: "item", label: "Paste", shortcut: "⌘V", disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Select All", shortcut: "⌘A", disabled: true },
  ];

  const viewItems: MenuItem[] = [
    ...(["icon", "list", "gallery"] as const).map((mode, index) => ({
      kind: "item" as const,
      label: `as ${mode === "icon" ? "Icons" : mode === "list" ? "List" : "Gallery"}`,
      shortcut: `⌘${index + 1}`,
      checked: commands.finderView === mode,
      disabled: !commands.setFinderView,
      onSelect: () => commands.setFinderView?.(mode),
    })),
    { kind: "separator" },
    {
      kind: "item",
      label: "Use Light Appearance",
      checked: preference === "light",
      onSelect: () => setPreference("light"),
    },
    {
      kind: "item",
      label: "Use Dark Appearance",
      checked: preference === "dark",
      onSelect: () => setPreference("dark"),
    },
    {
      kind: "item",
      label: "Match System",
      checked: preference === "system",
      onSelect: () => setPreference("system"),
    },
  ];

  const windowItems: MenuItem[] = [
    {
      kind: "item",
      label: "Minimise",
      shortcut: "⌘M",
      disabled: !commands.minimiseWindow,
      onSelect: () => commands.minimiseWindow?.(),
    },
    {
      kind: "item",
      label: "Zoom",
      disabled: !commands.zoomWindow,
      onSelect: () => commands.zoomWindow?.(),
    },
    { kind: "separator" },
    {
      kind: "item",
      label: "Bring All to Front",
      disabled: !commands.bringAllToFront,
      onSelect: () => commands.bringAllToFront?.(),
    },
  ];

  const helpItems: MenuItem[] = [
    { kind: "item", label: "All Work", href: "/" },
    { kind: "item", label: "CV", href: "/cv" },
    { kind: "separator" },
    { kind: "item", label: "Email Raha", href: `mailto:${CONTACT_EMAIL}`, external: true },
  ];

  return (
    // Deliberately not role="menubar". That role promises full menubar
    // keyboard semantics, and the buttons here are menu triggers rather than
    // menuitems, which is a contract the markup would be breaking.
    <nav
      aria-label="Menu bar"
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-2 text-sm text-foreground"
      style={{
        height: "var(--menubar-height)",
        background: "var(--sidebar-tint)",
        backdropFilter: "var(--menubar-blur)",
        WebkitBackdropFilter: "var(--menubar-blur)",
      }}
    >
      <div className="flex items-center gap-0.5">
        <Menu label="Rahatoon" items={rosetteItems} {...menuProps("rosette")}>
          <Rosette size={14} />
        </Menu>
        <Menu label={activeApp} items={appItems} bold {...menuProps("app")}>
          {activeApp}
        </Menu>
        <Menu label="File" items={fileItems} {...menuProps("file")} />
        <Menu label="Edit" items={editItems} {...menuProps("edit")} />
        <Menu label="View" items={viewItems} {...menuProps("view")} />
        <Menu label="Window" items={windowItems} {...menuProps("window")} />
        <Menu label="Help" items={helpItems} {...menuProps("help")} />
      </div>

      <div className="flex items-center gap-3 pr-1">
        <button
          type="button"
          onClick={toggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
          className="rounded p-0.5 text-sm hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent dark:hover:bg-white/15"
        >
          {theme === "dark" ? <Moon size={13} /> : <Sun size={13} />}
        </button>
        <Wifi size={14} />
        <Battery size={17} level={0.72} />
        <Clock />
      </div>
    </nav>
  );
}
