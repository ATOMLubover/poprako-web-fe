import { checkAuth } from "@/utils/auth";
import { redirect } from "react-router-dom";

export const loginPageLoader = async () => {
  const auth = await checkAuth();
  if (auth) {
    // 已登录，重定向到 dashboard 页面
    return redirect("/dashboard");
  }

  // 未登录，访问登录页面
  return null;
};
