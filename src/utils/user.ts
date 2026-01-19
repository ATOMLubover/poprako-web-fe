import { fetchCurrUser } from "@/features/login";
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

  return true;
};

export const checkCurrUserRoles = (roles: UserRole[]) => {
  const { currUser } = useAppStore.getState();
  if (!currUser) {
    return false;
  }

  return checkUserRoles(currUser, roles);
};

export const getRoles = (user: UserInfo) => {
  const roles: UserRole[] = [];

  if (user.isAdmin) {
    roles.push("admin");
  }
  if (user.assignedTranslatorAt) {
    roles.push("translator");
  }
  if (user.assignedProofreaderAt) {
    roles.push("proofreader");
  }
  if (user.assignedTypesetterAt) {
    roles.push("typesetter");
  }
  if (user.assignedRedrawerAt) {
    roles.push("redrawer");
  }
  if (user.assignedReviewerAt) {
    roles.push("reviewer");
  }
  if (user.assignedUploaderAt) {
    roles.push("uploader");
  }

  return roles;
};

export const getCurrUser = async () => {
  console.debug("[getCurrUser] Invoked");

  const { currUser } = useAppStore.getState();
  if (currUser) {
    return currUser;
  }

  console.debug("[getCurrUser] Current user not in store");

  // 补偿：尝试登录一次
  try {
    const user = await fetchCurrUser();

    console.debug("[getCurrUser] Fetched current user:", user);

    useAppStore.getState().setCurrUser(user);

    return user;
  } catch {
    console.debug("[getCurrUser] Failed to fetch current user");

    return null;
  }
};
