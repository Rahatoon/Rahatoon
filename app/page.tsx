import { getAllProjects } from "@/content/manifest";
import { toOSProject } from "@/lib/osData";
import { Shell } from "@/components/os/Shell";

export default function Home() {
  const projects = getAllProjects().map(toOSProject);

  return <Shell projects={projects} />;
}
