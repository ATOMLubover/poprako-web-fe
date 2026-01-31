import type { ReactNode } from "react";

/**
 * 确认对话框按钮样式变体
 * - mist: 非幂等操作，有进一步交互
 * - rose: 危险操作，有严重后果
 * - cloud: 安全操作，无副作用
 */
export type ConfirmVariant = "mist" | "rose" | "cloud";

/**
 * 确认对话框选项
 */
export interface ConfirmOptions {
  /** 对话框标题 */
  title?: string;
  /** 对话框内容 */
  content: ReactNode;
  /** 确认按钮样式变体，默认 mist */
  variant?: ConfirmVariant;
  /** 确认按钮文本，默认"确认" */
  confirmText?: string;
  /** 取消按钮文本，默认"取消" */
  cancelText?: string;
}

/**
 * 确认对话框 Context 值
 */
export interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}
