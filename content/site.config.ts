import type { SiteConfig } from "@/lib/schema";

/* Everything the visitor sees that is not a project lives here.
   TODO markers are deliberate: they fail loudly in `npm run validate`
   rather than shipping a link that points at the wrong place. */

export const siteConfig: SiteConfig = {
  name: "Raha Khodabakhshi",
  portfolioName: "Rahatoon",
  title: "Experience and Immersive Environments Designer",
  email: "TODO-replace@example.com",
  location: "Amsterdam, the Netherlands",
  url: "https://rahatoon.com",
  description:
    "Installations, interfaces and identities that ask people to notice something they would otherwise walk past.",

  socials: [
    {
      id: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/TODO-handle",
      icon: "/icons/social/instagram.svg",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/TODO-handle",
      icon: "/icons/social/linkedin.svg",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/Rahatoon",
      icon: "/icons/social/github.svg",
    },
  ],

  /* Dock order, left to right. Spec section 8. Every link icon points at
     the platform it actually depicts. */
  dock: [
    { kind: "app", id: "finder", label: "Finder", icon: "/icons/finder.svg" },
    { kind: "app", id: "case-studies", label: "Case Studies", icon: "/icons/case-studies.svg" },
    { kind: "app", id: "notes", label: "Notes", icon: "/icons/notes.svg" },
    { kind: "app", id: "calendar", label: "Calendar", icon: "/icons/calendar.svg" },
    { kind: "app", id: "certificates", label: "Certificates", icon: "/icons/certificates.svg" },
    { kind: "app", id: "time-machine", label: "Time Machine", icon: "/icons/time-machine.svg" },
    { kind: "app", id: "terminal", label: "Terminal", icon: "/icons/terminal.svg" },
    { kind: "app", id: "mail", label: "Mail", icon: "/icons/mail.svg" },
    { kind: "app", id: "settings", label: "System Settings", icon: "/icons/settings.svg" },
    { kind: "divider" },
    { kind: "link", id: "instagram", label: "Instagram", icon: "/icons/social/instagram.svg", url: "https://www.instagram.com/TODO-handle" },
    { kind: "link", id: "linkedin", label: "LinkedIn", icon: "/icons/social/linkedin.svg", url: "https://www.linkedin.com/in/TODO-handle" },
    { kind: "link", id: "github", label: "GitHub", icon: "/icons/social/github.svg", url: "https://github.com/Rahatoon" },
    { kind: "divider" },
    { kind: "trash", id: "trash", label: "Bin", icon: "/icons/trash.svg", iconFull: "/icons/trash-full.svg" },
  ],

  defaults: {
    wallpaper: "/wallpaper/big-sur-day.avif",
    appearance: "auto",
    accent: "blue",
    dockPosition: "bottom",
    dockSize: 56,
    dockMagnification: true,
  },

  attribution:
    "Interface icons, typography and wallpapers are the work of Apple Inc., recreated in Figma for this project. They are used here as a design homage and are not my own work. Apple, macOS, iPadOS, iOS and Finder are trademarks of Apple Inc.",
};

export default siteConfig;
