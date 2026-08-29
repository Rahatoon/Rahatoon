import type { MDXComponents } from "mdx/types";

/**
 * Global MDX component mapping. Phase 2 replaces these with the real
 * typographic components; for now the defaults keep semantics intact.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components };
}
