/**
 * Renders a project's MDX body.
 *
 * The dynamic import is what keeps the "one MDX file plus one manifest
 * line" promise: nothing here has to change when a project is added.
 * Webpack builds a context over content/projects, so every body is
 * compiled at build time and the page ships as static HTML.
 */
export async function ProjectBody({ slug }: { slug: string }) {
  const mod = (await import(`@/content/projects/${slug}.mdx`)) as {
    default: React.ComponentType;
  };
  const Body = mod.default;
  return <Body />;
}

/** The Notes app content, used by the About page and by Notes in phase 5. */
export async function NoteBody({ id }: { id: string }) {
  const mod = (await (id === "readme"
    ? import("@/content/about.mdx")
    : import(`@/content/notes/${id}.mdx`))) as { default: React.ComponentType };
  const Body = mod.default;
  return <Body />;
}
