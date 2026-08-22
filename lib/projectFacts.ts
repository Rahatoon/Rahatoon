import type { Project } from "@/lib/schema";
import { FOLDER_LABELS } from "@/lib/schema";

export type ProjectFact = { label: string; value: string };

/**
 * The role block shown identically on the plain /work/[slug] route and,
 * later, in the Get Info panel. One source of truth so both stay in sync.
 */
export function getProjectFacts(project: Project): ProjectFact[] {
  const facts: ProjectFact[] = [
    { label: "Role", value: project.role },
    { label: "Team", value: project.team },
    { label: "My contribution", value: project.contribution },
    { label: "Duration", value: project.duration },
    { label: "Context", value: project.context },
    { label: "Folder", value: FOLDER_LABELS[project.folder] },
    { label: "Year", value: formatYearRange(project) },
    { label: "Status", value: formatStatus(project.status) },
  ];

  if (project.client) facts.push({ label: "Client", value: project.client });
  if (project.collaborators?.length) {
    facts.push({ label: "Collaborators", value: project.collaborators.join(", ") });
  }

  return facts;
}

export function formatYearRange(project: Pick<Project, "year" | "yearEnd">): string {
  return project.yearEnd && project.yearEnd !== project.year
    ? `${project.year}, ${project.yearEnd}`
    : `${project.year}`;
}

export function formatStatus(status: Project["status"]): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatOutcome(outcome: "kept" | "abandoned" | "rebuilt"): string {
  return outcome.charAt(0).toUpperCase() + outcome.slice(1);
}
