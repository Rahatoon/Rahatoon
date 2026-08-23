"use client";

import { useEffect, useId, useRef } from "react";

export type MenuItem =
  | { kind: "separator" }
  | {
      kind: "item";
      label: string;
      shortcut?: string;
      disabled?: boolean;
      checked?: boolean;
      onSelect?: () => void;
      href?: string;
      external?: boolean;
    };

type Props = {
  label: string;
  items: MenuItem[];
  open: boolean;
  /** Set when any menu in the bar is open, so hovering switches menus. */
  barActive: boolean;
  onOpen: () => void;
  onClose: () => void;
  bold?: boolean;
  children?: React.ReactNode;
};

export function Menu({
  label,
  items,
  open,
  barActive,
  onOpen,
  onClose,
  bold,
  children,
}: Props) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (listRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

      event.preventDefault();
      const focusables = listRef.current?.querySelectorAll<HTMLElement>(
        "[role='menuitem']:not([aria-disabled='true'])",
      );
      if (!focusables?.length) return;

      const list = Array.from(focusables);
      const index = list.indexOf(document.activeElement as HTMLElement);
      const next =
        event.key === "ArrowDown"
          ? list[(index + 1 + list.length) % list.length]
          : list[(index - 1 + list.length) % list.length];
      next?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (open ? onClose() : onOpen())}
        // Once a menu is open, macOS switches menus on hover alone.
        onPointerEnter={() => barActive && !open && onOpen()}
        className={`flex h-6 items-center gap-1 rounded px-2 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
          bold ? "font-semibold" : ""
        } ${open ? "bg-accent text-[var(--accent-contrast)]" : "hover:bg-black/10 dark:hover:bg-white/15"}`}
      >
        {children ?? label}
      </button>

      {open && (
        <div
          ref={listRef}
          id={id}
          role="menu"
          aria-label={label}
          className="absolute left-0 top-[26px] z-50 min-w-[220px] rounded-lg border border-[var(--window-border)] p-1 shadow-[var(--window-shadow)] backdrop-blur-xl"
          style={{ background: "var(--sidebar-tint)" }}
        >
          {items.map((item, index) =>
            item.kind === "separator" ? (
              <div
                key={`sep-${index}`}
                role="separator"
                className="my-1 h-px bg-[var(--window-border)]"
              />
            ) : (
              <MenuRow key={item.label} item={item} onClose={onClose} />
            ),
          )}
        </div>
      )}
    </div>
  );
}

function MenuRow({ item, onClose }: { item: Extract<MenuItem, { kind: "item" }>; onClose: () => void }) {
  const className =
    "flex w-full items-center justify-between gap-6 rounded px-2 py-1 text-left text-sm focus-visible:outline-none " +
    (item.disabled
      ? "cursor-default text-foreground-muted opacity-50"
      : "hover:bg-accent hover:text-[var(--accent-contrast)] focus-visible:bg-accent focus-visible:text-[var(--accent-contrast)]");

  const body = (
    <>
      <span className="flex items-center gap-1.5">
        {item.checked && <span aria-hidden>✓</span>}
        {item.label}
      </span>
      {item.shortcut && (
        <span className="font-mono text-2xs opacity-70">{item.shortcut}</span>
      )}
    </>
  );

  if (item.href && !item.disabled) {
    return (
      <a
        role="menuitem"
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noreferrer noopener" : undefined}
        onClick={onClose}
        className={className}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      aria-disabled={item.disabled || undefined}
      disabled={item.disabled}
      onClick={() => {
        item.onSelect?.();
        onClose();
      }}
      className={className}
    >
      {body}
    </button>
  );
}
