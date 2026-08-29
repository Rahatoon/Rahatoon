import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Gallery } from "@/components/content/Gallery";
import { InfoPanel, formatYears, statusLabel } from "@/components/content/InfoPanel";
import { Iterations } from "@/components/content/Iterations";
import { ProjectBody } from "@/components/content/Mdx";
import { allProjects, config, getFolder, getProject } from "@/lib/content";
import { imageSize } from "@/lib/media";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return allProjects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.subtitle,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title}, ${config.portfolioName}`,
      description: project.subtitle,
      url: `/work/${project.slug}`,
      images: [{ url: project.cover.src, alt: project.cover.alt }],
    },
  };
}

export default async function CaseStudy({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const folder = getFolder(project.folder);
  const cover = await imageSize(project.cover.src, "landscape");

  /* Structured data, so a shared link and a search result both carry
     the role and the year rather than just a title. */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.subtitle,
    url: `${config.url}/work/${project.slug}`,
    dateCreated: String(project.year),
    creator: { "@type": "Person", name: config.name, url: config.url },
    keywords: project.tools.join(", "),
    ...(project.client ? { sourceOrganization: { "@type": "Organization", name: project.client } } : {}),
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header>
        {folder ? (
          <p className="doc-eyebrow">
            <Link href={`/work#${folder.id}`}>{folder.label}</Link>
          </p>
        ) : null}
        <h1 className="doc-title">{project.title}</h1>
        <p className="doc-standfirst">{project.subtitle}</p>

        <dl className="doc-meta">
          <div>
            <dt>Year</dt>
            <dd>{formatYears(project)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{statusLabel(project)}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{project.role}</dd>
          </div>
        </dl>
      </header>

      <div className="doc-cover">
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          width={cover.width}
          height={cover.height}
          sizes="(max-width: 1120px) 100vw, 1120px"
          priority
        />
      </div>

      <hr className="doc-rule" />

      <section aria-labelledby="info">
        <h2 className="doc-section-title" id="info">
          Get Info
        </h2>
        <InfoPanel project={project} folder={folder} />
      </section>

      <hr className="doc-rule" />

      <div className="prose">
        <ProjectBody slug={project.slug} />
      </div>

      {project.gallery.length > 0 ? (
        <>
          <hr className="doc-rule" />
          <section aria-labelledby="gallery">
            <h2 className="doc-section-title" id="gallery">
              Gallery
            </h2>
            <Gallery items={project.gallery} />
          </section>
        </>
      ) : null}

      {project.iterations.length > 0 ? (
        <>
          <hr className="doc-rule" />
          <section aria-labelledby="iterations">
            <h2 className="doc-section-title" id="iterations">
              Iterations
            </h2>
            <Iterations iterations={project.iterations} />
          </section>
        </>
      ) : null}

      <hr className="doc-rule" />
      <p className="print-hide">
        <Link href="/work">All work</Link>
      </p>
    </article>
  );
}
