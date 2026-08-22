"use client";

import { useState } from "react";
import { Menu, type MenuItem } from "./Menu";
import { Clock } from "./Clock";
import { Battery, Moon, Rosette, Sun, Wifi } from "@/components/icons/Glyphs";
import { useTheme } from "@/lib/useTheme";
import { CONTACT_EMAIL } from "@/content/links";

type Props = {
  /** Name of the frontmost app, shown in semibold next to the rosette. */
  activeApp: string;
};

export function MenuBar({ activeApp }: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const { theme, preference, setPreference, toggle } = useTheme();

  const close = () => setOpenMenu(null);
  const menuProps = (id: string) => ({
    open: openMenu === id,
    barActive: openMenu !== null,
    onOpen: () => setOpenMenu(id),
    onClose: close,
  });

  // Items are disabled where the feature does not exist yet, rather than
  // hidden, so the menus stay honest about what the shell can currently do.
  const rosetteItems: MenuItem[] = [
    { kind: "item", label: "About This Portfolio", disabled: true },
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
    { kind: "item", label: "New Finder Window", shortcut: "⌘N", disabled: true },
    { kind: "item", label: "Open", shortcut: "⌘O", disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Get Info", shortcut: "⌘I", disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Close Window", shortcut: "⌘W", disabled: true },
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
    { kind: "item", label: "as Icons", shortcut: "⌘1", disabled: true },
    { kind: "item", label: "as List", shortcut: "⌘2", disabled: true },
    { kind: "item", label: "as Gallery", shortcut: "⌘3", disabled: true },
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
    { kind: "item", label: "Minimise", shortcut: "⌘M", disabled: true },
    { kind: "item", label: "Zoom", disabled: true },
    { kind: "separator" },
    { kind: "item", label: "Bring All to Front", disabled: true },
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
      className="fixed inset-x-0 top-0 z-50 flex h-6 items-center justify-between px-2 text-xs text-foreground"
      style={{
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
          className="rounded p-0.5 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent dark:hover:bg-white/15"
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
