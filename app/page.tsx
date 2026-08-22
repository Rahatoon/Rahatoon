import { getAllProjects, getHeroProjects, FOLDER_LABELS, FOLDER_ORDER } from "@/content/manifest";

/**
 * Temporary placeholder. The real OS shell (Desktop / Tablet / Phone) lands in
 * build phase 3. This route exists in phase 1 only to prove the content layer:
 * every project MDX file parses and validates against the zod schema at build
 * time, and fails the build otherwise.
 */
export default function Home() {
  const projects = getAllProjects();
  const heroes = getHeroProjects();

  return (
    <main style={{ padding: "2rem", maxWidth: 720, margin: "0 auto" }}>
      <h1>Rahatoon</h1>
      <p>
        Scaffold phase. {projects.length} projects validated against the
        content schema, {heroes.length} marked as hero.
      </p>
      <ul>
        {FOLDER_ORDER.map((folder) => (
          <li key={folder}>
            {FOLDER_LABELS[folder]}:{" "}
            {projects
              .filter((p) => p.folder === folder)
              .map((p) => p.title)
              .join(", ")}
          </li>
        ))}
      </ul>
    </main>
  );
}
