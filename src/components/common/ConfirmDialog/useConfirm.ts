import { useContext } from "react";
import { ConfirmContext } from "./ConfirmContext";

/**
 * 使用全局确认对话框的 Hook
 * @returns confirm 函数，返回 Promise<boolean>
 * @throws 如果在 ConfirmProvider 外部使用会抛出错误
 */
export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return context;
}
