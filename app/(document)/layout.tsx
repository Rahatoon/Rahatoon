import Link from "next/link";

import { config } from "@/lib/content";

import "./document.css";

/**
 * The document routes.
 *
 * /work/[slug], /certificates and /cv have to work from a search
 * result, with JavaScript disabled, and on paper. Nothing in this
 * subtree ships a client component: no operating system chrome, no
 * window manager, no hydration.
 */
export default function DocumentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="doc">
      <header className="doc-header">
        <Link className="doc-wordmark" href="/">
          {config.portfolioName}
        </Link>
        <nav className="doc-nav" aria-label="Sections">
          <Link href="/work">Work</Link>
          <Link href="/certificates">Certificates</Link>
          <Link href="/cv">CV</Link>
        </nav>
      </header>

      <main className="doc-main">{children}</main>

      <footer className="doc-footer">
        <div>
          <span>
            {config.name}, {config.title}
          </span>
          <span>
            <a href={`mailto:${config.email}`}>{config.email}</a>
          </span>
        </div>
        <div>
          <p className="doc-attribution">{config.attribution}</p>
        </div>
      </footer>
    </div>
  );
}
