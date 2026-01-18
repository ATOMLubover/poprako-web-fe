import type { UserInfo } from "@/types/user";
import { create } from "zustand";

// 运行时的全局状态类型定义
export type AppState = {
  // 以下字段在登录后必须全部填充
  currUser: UserInfo | null;
  token: string | null;

  setCurrUser: (user: UserInfo) => void;
  setToken: (token: string) => void;

  getCurrUser: () => UserInfo | null;
  getToken: () => string | null;

  removeCurrUser: () => void;
  removeToken: () => void;
};

export const useAppStore = create<AppState>((set, get) => ({
  currUser: null,
  token: null,

  setCurrUser: (user: UserInfo) => set({ currUser: user }),
  setToken: (token: string) => set({ token }),

  getCurrUser: () => get().currUser,
  getToken: () => get().token,

  removeCurrUser: () => set({ currUser: null }),
  removeToken: () => set({ token: null }),
}));
