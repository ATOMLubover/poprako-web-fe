import type { UserRole } from "@/utils/user";

export const ROLE_STYLES: Record<UserRole, string> = {
  reviewer: "bg-orange-100/10 text-orange-900 border-2 border-orange-200/90",
  translator: "bg-yellow-100/10 text-yellow-800 border-2 border-yellow-200/90",
  proofreader: "bg-pink-100/10 text-pink-900 border-2 border-pink-200/90",
  typesetter: "bg-purple-100/10 text-purple-900 border-2 border-purple-200/90",
  redrawer: "bg-green-100/10 text-green-900 border-2 border-green-200/90",
  admin: "bg-red-100/10 text-red-900 border-2 border-red-200/90",
  uploader: "bg-blue-100/10 text-blue-900 border-2 border-blue-200/90",
};
