import { useCallback, useEffect, useState, useRef } from "react";
import { X } from "lucide-react";
import cn from "classnames";
import type { Toast } from "./types";

export type Props = {
  toast: Toast;
  onRemove: (id: string) => void;
};

/**
 * 单个 Toast 组件（更加紧凑的样式）
 */
export default function ToastItem(props: Props) {
  const { toast, onRemove } = props;

  const [isVisible, setIsVisible] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const removeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setIsVisible(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    setIsRemoving(true);

    if (removeTimeoutRef.current) {
      window.clearTimeout(removeTimeoutRef.current);
    }

    removeTimeoutRef.current = window.setTimeout(() => onRemove(toast.id), 300);
  }, [toast.id, onRemove]);

  useEffect(() => {
    const timer = window.setTimeout(handleDismiss, toast.duration);

    return () => {
      window.clearTimeout(timer);

      if (removeTimeoutRef.current) {
        window.clearTimeout(removeTimeoutRef.current);
      }
    };
  }, [toast.duration, handleDismiss]);

  const typeStyles = {
    success: {
      icon: "text-emerald-500",
      bar: "bg-emerald-500",
      border: "border-emerald-100",
    },
    error: {
      icon: "text-red-500",
      bar: "bg-red-500",
      border: "border-red-100",
    },
    info: {
      icon: "text-blue-500",
      bar: "bg-blue-500",
      border: "border-blue-100",
    },
  };

  const currentStyle = typeStyles[toast.type];

  return (
    <div
      role="alert"
      data-state={isVisible ? "open" : "closed"}
      className={cn(
        // layout & sizing — 更紧凑，但允许多行消息
        "pointer-events-auto relative flex w-full items-start justify-between overflow-hidden rounded-md p-2 shadow-sm",

        // border & background
        "border bg-white",

        // transition / animation
        "transition-all duration-300 ease-out",
        "data-[state=closed]:translate-x-full data-[state=closed]:opacity-0 data-[state=open]:translate-x-0 data-[state=open]:opacity-100",

        // type specific border color
        currentStyle.border,
      )}
    >
      <span
        className={cn(
          "max-w-40 flex-1 pr-2 text-sm font-medium",
          "wrap-break-word whitespace-normal",
          currentStyle.icon,
        )}
      >
        {toast.message}
      </span>

      <button
        onClick={handleDismiss}
        className={cn(
          "ml-2 rounded p-1 text-gray-400 transition-colors",
          "hover:bg-gray-100 hover:text-gray-900",
          "focus:ring-2 focus:ring-gray-200 focus:outline-none",
        )}
        aria-label="关闭通知"
      >
        <X size={14} />
      </button>

      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gray-100/50">
        <div
          className={cn(
            "h-full w-full origin-left transition-transform ease-linear",
            currentStyle.bar,
          )}
          style={{
            transitionDuration: `${toast.duration}ms`,
            transform: isVisible && !isRemoving ? "scaleX(0)" : "scaleX(1)",
          }}
        />
      </div>
    </div>
  );
}
