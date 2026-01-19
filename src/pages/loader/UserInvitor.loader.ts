import { checkUserRoles, getCurrUser } from "@/utils/user";
import { redirect } from "react-router-dom";

export const userInvitorLoader = async () => {
  console.debug("[Loader] userInvitorLoader invoked");

  const currUser = await getCurrUser();
  if (!currUser) {
    // 未登录，重定向到登录页面
    console.debug("[Loader] User not logged in, redirecting to /login");

    return redirect("/login");
  }

  console.debug("[Loader] User is logged in");

  // 已登录，检查是否是管理员
  if (!checkUserRoles(currUser, ["admin"])) {
    // 非管理员，重定向到用户面板首页
    return redirect("/user-panel");
  }

  // 已登录且是管理员，允许访问
  return null;
};
