import type { FolderMeta, Project } from "@/lib/schema";

const STATUS_LABEL: Record<Project["status"], string> = {
  shipped: "Shipped",
  exhibited: "Exhibited",
  concept: "Concept",
  ongoing: "Ongoing",
};

export function formatYears(project: Project): string {
  return project.yearEnd && project.yearEnd !== project.year
    ? `${project.year} to ${project.yearEnd}`
    : String(project.year);
}

export function statusLabel(project: Project): string {
  return STATUS_LABEL[project.status];
}

/**
 * The Get Info data, rendered as a document.
 *
 * The same fields drive the Get Info panel in phase 5. Role and "my
 * contribution" are separate rows on purpose: an assessor needs to see
 * what she did as distinct from what the team delivered, and a single
 * merged field always blurs the two.
 */
export function InfoPanel({
  project,
  folder,
}: {
  project: Project;
  folder?: FolderMeta;
}) {
  return (
    <dl className="info-grid">
      <dt>Role</dt>
      <dd>{project.role}</dd>

      <dt>Team</dt>
      <dd>{project.team}</dd>

      <dt>My contribution</dt>
      <dd className="info-emphasis">{project.contribution}</dd>

      <dt>Duration</dt>
      <dd>{project.duration}</dd>

      <dt>Context</dt>
      <dd>{project.context}</dd>

      {folder ? (
        <>
          <dt>Category</dt>
          <dd>{folder.label}</dd>
        </>
      ) : null}

      <dt>Year</dt>
      <dd>{formatYears(project)}</dd>

      <dt>Status</dt>
      <dd>{statusLabel(project)}</dd>

      <dt>Tools</dt>
      <dd>
        <ul className="pill-list">
          {project.tools.map((tool) => (
            <li key={tool} className="pill">
              {tool}
            </li>
          ))}
        </ul>
      </dd>

      {project.client ? (
        <>
          <dt>Client</dt>
          <dd>{project.client}</dd>
        </>
      ) : null}

      {project.collaborators && project.collaborators.length > 0 ? (
        <>
          <dt>Collaborators</dt>
          <dd>{project.collaborators.join(", ")}</dd>
        </>
      ) : null}

      {project.outcomes.length > 0 ? (
        <>
          <dt>Outcomes</dt>
          <dd>
            <ul className="outcome-list">
              {project.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          </dd>
        </>
      ) : null}

      {project.links && project.links.length > 0 ? (
        <>
          <dt>Links</dt>
          <dd>
            <ul className="outcome-list">
              {project.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} rel="noopener noreferrer" target="_blank">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </dd>
        </>
      ) : null}
    </dl>
  );
}
