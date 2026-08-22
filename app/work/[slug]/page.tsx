import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllSlugs, getProjectBySlug } from "@/content/manifest";
import { getProjectFacts, formatOutcome } from "@/lib/projectFacts";
import { AssetImage } from "@/components/media/AssetImage";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.subtitle,
    openGraph: {
      title: project.title,
      description: project.subtitle,
      type: "article",
      images: [
        {
          url: `/api/og?slug=${project.slug}`,
          width: 1200,
          height: 630,
          alt: `${project.title}, ${project.subtitle}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.subtitle,
      images: [`/api/og?slug=${project.slug}`],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const { default: CaseStudyBody } = await import(
    `../../../content/projects/${slug}.mdx`
  );

  const facts = getProjectFacts(project);

  return (
    <main className="mx-auto max-w-[720px] px-6 py-16 text-foreground">
      <Link
        href="/"
        className="print:hidden text-xs font-mono text-foreground-muted hover:text-accent"
      >
        Back to Rahatoon
      </Link>

      <article>
        <header className="mt-8 mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
            {facts.find((f) => f.label === "Folder")?.value}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-tight">
            {project.title}
          </h1>
          <p className="mt-3 text-base text-foreground-muted">{project.subtitle}</p>
        </header>

        <div className="relative mb-10 aspect-video w-full overflow-hidden rounded-lg bg-surface-secondary">
          <AssetImage
            src={project.cover.src}
            alt={project.cover.alt}
            sizes="(max-width: 720px) 100vw, 720px"
            priority
          />
        </div>

        <dl className="mb-12 grid grid-cols-1 gap-x-8 gap-y-4 border-y border-[var(--window-border)] py-6 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
                {fact.label}
              </dt>
              <dd className="mt-1 text-sm">{fact.value}</dd>
            </div>
          ))}
          <div>
            <dt className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
              Tools
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {project.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-[var(--window-border)] px-2 py-0.5 text-xs"
                >
                  {tool}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="text-body [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mb-4">
          <CaseStudyBody />
        </div>

        <section className="mt-12">
          <h2 className="mb-3 text-xl font-semibold">Outcomes</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {project.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>

        {project.gallery.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">Gallery</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {project.gallery.map((item) => (
                <figure key={item.src}>
                  {item.type === "video" ? (
                    <video
                      src={item.src}
                      controls
                      className="w-full rounded-lg bg-surface-secondary"
                    />
                  ) : (
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface-secondary">
                      <AssetImage
                        src={item.src}
                        alt={item.alt}
                        sizes="(max-width: 640px) 100vw, 50vw"
                      />
                    </div>
                  )}
                  {item.caption && (
                    <figcaption className="mt-2 text-xs text-foreground-muted">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Iterations</h2>
          {project.iterations.length === 0 ? (
            <p className="text-sm text-foreground-muted">
              No iterations recorded for this project yet.
            </p>
          ) : (
            <ol className="space-y-6 border-l border-[var(--window-border)] pl-6">
              {project.iterations.map((iteration) => (
                <li key={iteration.label}>
                  <p className="text-xs font-mono uppercase tracking-widest text-foreground-muted">
                    {iteration.date} · {formatOutcome(iteration.outcome)}
                  </p>
                  <p className="mt-1 font-semibold">{iteration.label}</p>
                  <p className="mt-1 text-sm text-foreground-muted">{iteration.note}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {project.links && project.links.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 text-xl font-semibold">Links</h2>
            <ul className="space-y-1 text-sm">
              {project.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    className="text-accent underline underline-offset-2"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}
