"use client";

type Props = {
  focused: boolean;
  onClose: () => void;
  onMinimise: () => void;
  onZoom: () => void;
  /** Get Info windows cannot be zoomed, matching macOS. */
  zoomDisabled?: boolean;
};

/**
 * Close, minimise and zoom.
 *
 * Two details carry the illusion: the glyphs appear only when the group is
 * hovered, not the individual button, and an unfocused window's lights drop to
 * grey. Colour returns the moment the window is focused again.
 */
export function TrafficLights({
  focused,
  onClose,
  onMinimise,
  onZoom,
  zoomDisabled,
}: Props) {
  return (
    <div className="group/lights flex items-center gap-2">
      <Light
        label="Close window"
        focused={focused}
        colour="var(--color-traffic-close)"
        ring="var(--color-traffic-close-ring)"
        onClick={onClose}
      >
        <path d="M4 4l6 6M10 4l-6 6" />
      </Light>

      <Light
        label="Minimise window"
        focused={focused}
        colour="var(--color-traffic-minimise)"
        ring="var(--color-traffic-minimise-ring)"
        onClick={onMinimise}
      >
        <path d="M3.6 7h6.8" />
      </Light>

      <Light
        label="Zoom window"
        focused={focused}
        colour="var(--color-traffic-zoom)"
        ring="var(--color-traffic-zoom-ring)"
        onClick={onZoom}
        disabled={zoomDisabled}
      >
        <path d="M4.6 8.6v1.8h1.8M9.4 5.4V3.6H7.6" />
      </Light>
    </div>
  );
}

function Light({
  label,
  focused,
  colour,
  ring,
  onClick,
  disabled,
  children,
}: {
  label: string;
  focused: boolean;
  colour: string;
  ring: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        if (!disabled) onClick();
      }}
      disabled={disabled}
      className="flex h-3 w-3 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      style={{
        backgroundColor: focused && !disabled ? colour : "var(--traffic-idle)",
        borderColor: focused && !disabled ? ring : "transparent",
      }}
    >
      <svg
        width="9"
        height="9"
        viewBox="0 0 14 14"
        fill="none"
        stroke="rgba(0,0,0,0.62)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        // Glyphs reveal on hover of the whole group, never one at a time.
        className="opacity-0 transition-opacity group-hover/lights:opacity-100"
      >
        {children}
      </svg>
    </button>
  );
}
