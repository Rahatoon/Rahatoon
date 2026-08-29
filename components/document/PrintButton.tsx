"use client";

/**
 * A convenience, never a requirement. The page prints correctly from
 * the browser's own menu whether or not this hydrates.
 */
export function PrintButton() {
  return (
    <button className="print-button print-hide" type="button" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
