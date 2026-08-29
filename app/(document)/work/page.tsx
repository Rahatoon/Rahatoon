import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatYears, statusLabel } from "@/components/content/InfoPanel";
import { allFolders, allProjects, config } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: `Projects by ${config.name}, across immersive installations, creative coding, graphic design, fashion, experiments, workshops and concepts.`,
  alternates: { canonical: "/work" },
};

export default function WorkIndex() {
  return (
    <>
      <p className="doc-eyebrow">Work</p>
      <h1 className="doc-title">{allProjects.length} projects, seven folders</h1>
      <p className="doc-standfirst">
        Every project lists the role, the team, and what {config.name.split(" ")[0]} did as
        distinct from what the team delivered.
      </p>

      {allFolders.map((folder) => {
        const projects = allProjects.filter((p) => p.folder === folder.id);
        if (projects.length === 0) return null;

        return (
          <section key={folder.id}>
            <hr className="doc-rule" />
            <h2 className="folder-heading" id={folder.id}>
              <Image src={folder.icon} alt="" width={26} height={26} aria-hidden />
              {folder.label}
            </h2>
            <p className="folder-note">{folder.description}</p>

            <ul className="card-grid">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link className="card" href={`/work/${project.slug}`}>
                    <span className="card-thumb">
                      <Image
                        src={project.cover.src}
                        alt={project.cover.alt}
                        width={640}
                        height={400}
                        sizes="(max-width: 640px) 100vw, 320px"
                      />
                    </span>
                    <h3 className="card-title">{project.title}</h3>
                    <p className="card-sub">{project.subtitle}</p>
                    <p className="card-foot">
                      <span>{formatYears(project)}</span>
                      <span>{statusLabel(project)}</span>
                      {project.isHero ? <span>Highlight</span> : null}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
