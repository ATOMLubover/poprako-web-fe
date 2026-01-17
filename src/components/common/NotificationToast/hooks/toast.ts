import { createContext, useContext } from "react";
import type { ToastContextValue } from "../types/types";

export const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * 方便外部调用的 Hook
 */
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
};
