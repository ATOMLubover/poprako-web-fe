import cn from "classnames";
import { useState } from "react";

type Props = {
  defaultAsTrue?: boolean;
  trueText: string;
  falseText: string;
  onChange: (status: boolean) => void;
  isDisabled?: boolean;
  /** 以 rem 为单位，默认 1 */
  fontSize?: number;
  /** 以 rem 为单位，默认 5 */
  minWidth?: number;
  /** 注入的属性类 */
  className?: string;
};

export function NatureSwitch({
  defaultAsTrue = false,
  trueText,
  falseText,
  onChange,
  isDisabled = false,
  fontSize = 1,
  minWidth = 10,
  className = "",
}: Props) {
  const [currStatus, setCurrStatus] = useState(defaultAsTrue);

  const toggleStatus = () => {
    if (isDisabled) return;
    const newStatus = !currStatus;
    setCurrStatus(newStatus);
    onChange(newStatus);
  };

  return (
    <div
      onClick={toggleStatus}
      style={{
        fontSize: `${fontSize}rem`,
        minWidth: `${minWidth}rem`,
      }}
      className={cn(
        "relative flex cursor-pointer items-center px-1 py-1 select-none",
        "rounded-md border transition-all duration-300 ease-in-out outline-none",
        "border-slate-200/60 bg-slate-50/50 shadow-sm",
        "hover:border-slate-300 hover:shadow-md",
        isDisabled
          ? "cursor-not-allowed opacity-40 grayscale-50"
          : "active:scale-[0.98]",
        className,
      )}
    >
      {/* 背景轨道文字 */}
      <div className="flex w-full justify-around font-medium text-slate-400">
        <span
          className={cn(
            "z-10 transition-colors duration-300",
            !currStatus && "font-semibold text-slate-700",
          )}
        >
          {falseText}
        </span>
        <span
          className={cn(
            "z-10 transition-colors duration-300",
            currStatus && "font-semibold text-slate-700",
          )}
        >
          {trueText}
        </span>
      </div>

      {/* 滑块核心 */}
      <div
        className={cn(
          "absolute top-1 bottom-1 left-1 w-[calc(50%-4px)]",
          "rounded-lg border-2 border-gray-300/80 bg-emerald-100/40",
          "transition-transform duration-300 ease-[cubic-bezier(0.34,1.1,0.64,1)]",
          currStatus ? "translate-x-full" : "translate-x-0",
        )}
      />
    </div>
  );
}
