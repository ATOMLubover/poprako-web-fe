import { createPortal } from "react-dom";
import { useEffect } from "react";
import { X } from "lucide-react";
import cn from "classnames";

type NatureModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * 通用模态对话框组件
 * 使用 Portal 渲染到 document.body，提供背景遮罩和关闭功能
 */
export default function NatureModal({
  isOpen,
  onClose,
  title,
  children,
  className,
}: NatureModalProps) {
  // ESC 键关闭
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // 禁止背景滚动
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 对话框内容 */}
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-lg border-2 border-gray-300 bg-white shadow-2xl",
          className,
        )}
      >
        {/* 头部 */}
        {title && (
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              aria-label="关闭"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {/* 内容区 */}
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
