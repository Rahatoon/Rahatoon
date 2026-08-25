import type { AppSpec } from "@/components/apps/AppContent";
import type { AppIconName } from "@/components/icons/AppIcon";

export type PhoneIcon = {
  id: string;
  label: string;
  icon: AppIconName;
  /** Overrides the icon's tile gradient. Folders carry their own hue. */
  tone?: [string, string];
  /** Either an app to open, an external link, or a custom action. */
  spec?: AppSpec;
  href?: string;
  action?: () => void;
};
