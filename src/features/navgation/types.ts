import type { LucideIcon } from "lucide-react";

export type NavId =
  | "comic-panel"
  | "translator"
  | "symbols"
  | "toolbox"
  | "settings";

export type NavConfig = {
  id: NavId;
  path: string;
  label: string;
  icon: LucideIcon;
  special?: boolean;
};
