import { useState, useRef, useCallback, type ReactNode } from "react";
import cn from "classnames";
import NatureModal from "../NatureModal";
import NatureButton from "../NatureButton";
import { ConfirmContext } from "./ConfirmContext";
import type { ConfirmOptions } from "./types";

interface ConfirmProviderProps {
  children: ReactNode;
}

/**
 * 全局确认对话框 Provider
 * 提供 Promise-based 的确认对话框功能
 */
export default function ConfirmProvider({ children }: ConfirmProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({ content: "" });
  const resolveRef = useRef<(value: boolean) => void>(() => {});

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setOptions({
        confirmText: "确认",
        cancelText: "取消",
        variant: "mist",
        ...opts,
      });
      resolveRef.current = resolve;
      setIsOpen(true);
    });
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    resolveRef.current(false);
  }, []);

  const handleConfirm = useCallback(() => {
    setIsOpen(false);
    resolveRef.current(true);
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <NatureModal
        isOpen={isOpen}
        onClose={handleClose}
        title={options.title}
        className="max-w-md"
      >
        <div className={cn("py-2", "text-gray-700")}>{options.content}</div>
        <div className={cn("mt-6", "flex", "justify-end", "gap-3")}>
          <NatureButton variant="cloud" onClick={handleClose} minWidth={0}>
            {options.cancelText}
          </NatureButton>
          <NatureButton
            variant={options.variant}
            onClick={handleConfirm}
            minWidth={0}
          >
            {options.confirmText}
          </NatureButton>
        </div>
      </NatureModal>
    </ConfirmContext.Provider>
  );
}
