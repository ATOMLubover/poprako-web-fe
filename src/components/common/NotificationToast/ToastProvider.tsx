import React, { useCallback, useMemo, useState } from "react";
import cn from "classnames";
import type { Toast, ToastType } from "./types";
import ToastItem from "./ToastItem";
import { ToastContext } from "./hooks";

const uid = () => Math.random().toString(36).slice(2, 9);

interface Props {
  children: React.ReactNode;
}

export default function ToastProvider(props: Props) {
  const { children } = props;

  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string, duration = 3000) => {
      const id = uid();
      setToasts((prev) => [...prev, { id, type, message, duration }]);
    },
    [],
  );

  const value = useMemo(
    () => ({ showToast, removeToast }),
    [showToast, removeToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Toast 容器：使用 Tailwind v4 实用类 */}
      <div
        className={cn(
          "pointer-events-none fixed top-4 right-4 left-4 z-9999",
          "flex flex-col gap-3",
          "md:left-auto md:w-auto md:min-w-[320px]",
        )}
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
