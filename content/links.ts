/**
 * Outbound links, in one place.
 *
 * The current Framer site has social icons pointing at the wrong destinations.
 * Every entry here must point at the service its icon names. Anything without a
 * real account is simply left out rather than pointed somewhere else: there is
 * no Behance entry because there is no Behance profile to link to.
 *
 * TODO: replace the placeholder handles with the real ones.
 */

export type SocialId = "instagram" | "linkedin" | "github";

export type SocialLink = {
  id: SocialId;
  label: string;
  url: string;
  /** Guards against the exact bug this file exists to prevent. */
  expectedHost: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/rahatoon",
    expectedHost: "instagram.com",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/rahatoon",
    expectedHost: "linkedin.com",
  },
  {
    id: "github",
    label: "GitHub",
    url: "https://github.com/Rahatoon",
    expectedHost: "github.com",
  },
];

export const CONTACT_EMAIL = "rahatoonam@gmail.com";

/**
 * Fails the build if an icon would send someone to the wrong service, which is
 * the regression this module is here to make impossible.
 */
for (const link of SOCIAL_LINKS) {
  const host = new URL(link.url).hostname.replace(/^www\./, "");
  if (host !== link.expectedHost) {
    throw new Error(
      `Social link "${link.label}" points at ${host}, expected ${link.expectedHost}.`,
    );
  }
}
