import { getAllProjects, getAboutHtml } from "@/content/manifest";
import { toOSProject } from "@/lib/osData";
import { publicAssetExists } from "@/lib/media";
import { Shell } from "@/components/os/Shell";

export default function Home() {
  const projects = getAllProjects().map((project) =>
    toOSProject(project, publicAssetExists(project.cover.src)),
  );

  return <Shell projects={projects} aboutHtml={getAboutHtml()} />;
}
