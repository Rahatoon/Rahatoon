import type { AppSpec } from "@/components/apps/AppContent";

export type PhoneIcon = {
  id: string;
  label: string;
  Glyph: (props: { size?: number; className?: string }) => React.ReactElement;
  /** Either an app to open, an external link, or a custom action. */
  spec?: AppSpec;
  href?: string;
  action?: () => void;
};
