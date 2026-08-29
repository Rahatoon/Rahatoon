import Link from "next/link";

import { allCertificates, allFolders, allNotes, allProjects, config } from "@/lib/content";

/**
 * Phase 1 placeholder.
 *
 * The OS shell (components/os/Shell.tsx, picking between the desktop,
 * tablet and phone shells) replaces this in phase 3. Until then this
 * page exists to prove the content pipeline resolves end to end.
 */
export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "64px 24px" }}>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-large-title)", margin: 0 }}>
        {config.portfolioName}
      </h1>
      <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-body)" }}>
        {config.name}, {config.title}
      </p>

      <p style={{ fontSize: "var(--text-body)", lineHeight: 1.6 }}>
        The desktop shell arrives in phase 3. The document routes are live:{" "}
        <Link href="/work">Work</Link>, <Link href="/certificates">Certificates</Link>{" "}
        and <Link href="/cv">CV</Link>.
      </p>

      <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 16px", fontSize: "var(--text-base)" }}>
        <dt style={{ color: "var(--text-secondary)" }}>Projects</dt>
        <dd style={{ margin: 0 }}>{allProjects.length}</dd>
        <dt style={{ color: "var(--text-secondary)" }}>Folders</dt>
        <dd style={{ margin: 0 }}>{allFolders.length}</dd>
        <dt style={{ color: "var(--text-secondary)" }}>Notes</dt>
        <dd style={{ margin: 0 }}>{allNotes.length}</dd>
        <dt style={{ color: "var(--text-secondary)" }}>Certificates</dt>
        <dd style={{ margin: 0 }}>{allCertificates.length}</dd>
      </dl>

      {allFolders.map((folder) => (
        <section key={folder.id}>
          <h2 style={{ fontSize: "var(--text-title-3)", marginBottom: 4 }}>{folder.label}</h2>
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: "var(--text-base)" }}>
            {allProjects
              .filter((project) => project.folder === folder.id)
              .map((project) => (
                <li key={project.slug}>
                  <Link href={`/work/${project.slug}`}>{project.title}</Link>
                  {project.isHero ? " (highlight)" : ""}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
