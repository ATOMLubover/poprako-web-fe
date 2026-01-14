import { create } from "zustand";

// 运行时的全局状态类型定义
export type AppState = {
  // 以下字段在登录后必须全部填充
  userId: string | null;
  token: string | null;
};

export const useAppStore = create<AppState>((set, get) => ({
  userId: null,
  token: null,

  setUserId: (userId: string) => set({ userId }),
  setToken: (token: string) => set({ token }),

  getUserId: () => get().userId,
  getToken: () => get().token,
}));
