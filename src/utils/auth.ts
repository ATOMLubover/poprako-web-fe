import { fetchCurrUser } from "@/features/login/api";
import { getAuthToken } from "./authStore";

export const checkAuth = async () => {
  const token = getAuthToken();
  if (token) {
    // 当本地存储有 token 时，乐观地认为用户已登录
    console.debug("[checkAuth] 本地存储有 token，假设已登录");

    return true;
  }

  // 尝试使用 token 获取当前用户的信息
  try {
    // 返回值忽略
    // 如果获取成功，说明 token 有效
    await fetchCurrUser();
  } catch (err) {
    // 获取用户信息失败，说明 token 无效
    console.debug("[checkAuth] 无效的 token:", err);
    return false;
  }

  return true;
};
