import { LayoutDashboard, Settings, User } from "lucide-react";
import type { NavConfig } from "../types/types";

export const MAIN_NAV: NavConfig[] = [
  {
    id: "comic-panel",
    label: "漫画仪表盘",
    icon: LayoutDashboard,
    path: "/comic-panel",
  },
  {
    id: "user-panel",
    label: "成员列表",
    icon: User,
    path: "/user-panel",
  },
  // {
  //   id: "translator",
  //   label: "工作区",
  //   icon: FileText,
  //   path: "/translator",
  // },
  // {
  //   id: "symbols",
  //   label: "特殊符号",
  //   icon: Star,
  //   special: false,
  //   path: "/symbols",
  // },
  // {
  //   id: "toolbox",
  //   label: "工具箱",
  //   icon: Wrench,
  //   path: "/toolbox",
  // },
];

export const FOOTER_NAV: NavConfig = {
  id: "settings",
  label: "设置",
  icon: Settings,
  path: "/settings",
};
