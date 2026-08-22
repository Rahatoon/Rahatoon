import type { Project } from "@/lib/schema";
import { FOLDERS } from "@/lib/schema";

/**
 * The slice of a project the OS shell needs on the client. The MDX body stays
 * on the server, case study windows load it from the real route instead.
 */
export type OSProject = Omit<Project, "body">;

export function toOSProject({ body, ...rest }: Project): OSProject {
  void body;
  return rest;
}

export const FOLDER_ORDER = FOLDERS;
