"use client";

import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/content/links";

/**
 * Notes, the README of the portfolio. Uses the Persian accent, which is the
 * only place besides the wallpaper the spec allows it.
 */
export function Notes({ aboutHtml }: { aboutHtml: string }) {
  return (
    <div className="mx-auto max-w-[560px] px-7 py-7 text-foreground">
      <header className="mb-5 border-b border-[var(--window-border)] pb-4">
        <p
          className="font-mono text-2xs uppercase tracking-widest"
          style={{ color: "var(--color-accent-persian)" }}
        >
          README
        </p>
        <h1 className="mt-1 font-display text-3xl">Rahatoon</h1>
      </header>

      <div
        className="case-study-body text-sm leading-[1.65]"
        // Authored content, compiled from content/about.mdx at build time.
        dangerouslySetInnerHTML={{ __html: aboutHtml }}
      />

      <footer className="mt-6 border-t border-[var(--window-border)] pt-4">
        <p className="text-xs">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-accent underline underline-offset-2"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-4 text-xs">
          {SOCIAL_LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
                className="text-accent underline underline-offset-2"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
