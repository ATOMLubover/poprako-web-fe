import { checkAuth } from "@/utils/auth";
import { redirect } from "react-router-dom";

export const guardLayoutLoader = async () => {
  const auth = await checkAuth();
  if (!auth) {
    // 未登录，重定向到登录页面
    console.debug("[GuardLayout] 未登录，重定向到登录页面");

    return redirect("/login");
  }

  // 已登录，继续访问子路由
  console.debug("[GuardLayout] 已登录，继续访问子路由");

  return null;
};
