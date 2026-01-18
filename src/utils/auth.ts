import { fetchCurrUser } from "@/features/login";
import { getAuthToken, removeAuthToken, saveAuthToken } from "./authStore";
import { useAppStore } from "@/store/app";

export const NON_AUTH_EVENT = new CustomEvent("app:unauhorized");

export const checkAuth = async () => {
  const authToken = getAuthToken();
  if (!authToken) {
    // 没有 token，直接认为是未登录
    return false;
  }

  // // 检查本地 store，确认是否有用户信息
  // const { token, currUser } = useAppStore.getState();
  // if (!token || !currUser) {
  //   return false;
  // }

  // 尝试使用 token 获取当前用户的信息
  try {
    // 返回值忽略
    // 如果获取成功，说明 token 有效
    const user = await fetchCurrUser();

    // 存储到当前内存存储
    saveAuthToken(authToken);

    useAppStore.setState((state) => ({
      ...state,
      token: authToken,
      currUser: user,
    }));
  } catch (err) {
    // 获取用户信息失败，说明 token 无效
    console.debug("[checkAuth] 无效的 token:", err, "auth", authToken);

    removeAuthToken();

    useAppStore.setState((state) => ({
      ...state,
      token: null,
      currUser: null,
    }));

    return false;
  }

  return true;
};
