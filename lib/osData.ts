import type { Project } from "@/lib/schema";
import { FOLDERS } from "@/lib/schema";

/**
 * The slice of a project the OS shell needs on the client. The MDX body stays
 * on the server, case study windows load it from the real route instead.
 */
export type OSProject = Omit<Project, "body"> & {
  /**
   * Whether the cover file is actually on disk, so the shell's preview panes
   * know whether to draw the image or a labelled placeholder. Resolved by the
   * caller rather than here: the check reads the filesystem, and this module is
   * pulled into the client bundle through the shell's prop types.
   */
  coverExists: boolean;
};

export function toOSProject({ body, ...rest }: Project, coverExists: boolean): OSProject {
  void body;
  return { ...rest, coverExists };
}

export const FOLDER_ORDER = FOLDERS;
