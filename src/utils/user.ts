import { useAppStore } from "@/store/app";
import type { UserInfo } from "@/types/user";

export type UserRole =
  | "admin"
  | "translator"
  | "proofreader"
  | "typesetter"
  | "redrawer"
  | "reviewer"
  | "uploader";

export const checkUserRoles = (user: UserInfo, roles: UserRole[]) => {
  for (const role of roles) {
    switch (role) {
      case "admin":
        if (user.isAdmin !== true) {
          return false;
        }
        break;

      case "translator":
        if (user.assignedTranslatorAt === undefined) {
          return false;
        }
        break;

      case "proofreader":
        if (user.assignedProofreaderAt === undefined) {
          return false;
        }
        break;

      case "typesetter":
        if (user.assignedTypesetterAt === undefined) {
          return false;
        }
        break;

      case "redrawer":
        if (user.assignedRedrawerAt === undefined) {
          return false;
        }
        break;

      case "reviewer":
        if (user.assignedReviewerAt === undefined) {
          return false;
        }
        break;

      case "uploader":
        if (user.assignedUploaderAt === undefined) {
          return false;
        }
        break;
    }
  }
};

export const checkCurrUserRoles = (roles: UserRole[]) => {
  const { currUser } = useAppStore.getState();
  if (!currUser) {
    return false;
  }

  return checkUserRoles(currUser, roles);
};
