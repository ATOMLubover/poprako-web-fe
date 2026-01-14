import { useState, type CSSProperties, type ReactNode } from "react";
import { type AsyncFunc } from "@/utils/types";
import cn from "classnames";
import LoadingDots from "./LodingDots";

type Variant = "mist" | "rose" | "cloud";

type Props = {
  onClick: AsyncFunc<void>;
  children?: ReactNode;
  /** 颜色样式，可选 */
  variant?: Variant;
  isDisabled?: boolean;
  /** 以像素为单位，默认 15 */
  fontSize?: number;
  /** 以像素为单位，默认 50 */
  minWidth?: number;
};

// 适应文本大小的自然风格按钮组件
export default function NatureButton(props: Props) {
  // 解构 props，并设置默认值
  const {
    onClick,
    variant = "mist",
    isDisabled = false,
    children = null,
    fontSize = 15,
    minWidth = 50,
  } = props;

  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isDisabled || isLoading) return;

    if (!onClick) {
      console.warn("[NatureButton] onClick 未设置");
      return;
    }

    try {
      const result = onClick();

      if (result && typeof (result as Promise<void>).then === "function") {
        // 仅针对异步函数设置加载状态
        setIsLoading(true);

        await result;

        setIsLoading(false);
      }
    } catch (error) {
      console.error("[NatureButton] 点击处理程序出错:", error);
      setIsLoading(false);
    }
  };

  const dynStyles: CSSProperties = {
    minWidth: `${minWidth}px`,
    fontSize: `${fontSize}px`,
  };

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={cn(
        "relative inline-flex items-center justify-center",
        "px-2.5 py-1",
        "rounded-sm",
        "text-[15px] font-medium tracking-[0.5px] whitespace-nowrap",
        "cursor-pointer outline-none",

        "transition-all duration-250 ease-in-out",

        "active:scale-99 active:brightness-90",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40",

        variant === "mist" && "theme-mist",
        variant === "rose" && "theme-rose",
        variant === "cloud" && "theme-cloud",

        "bg-[rgb(var(--theme-surface))] text-[rgb(var(--theme-primary))]",
        "border-2 border-solid border-transparent",

        "hover:border-[rgb(var(--theme-primary))] hover:bg-[rgb(var(--theme-hover))]",
        "focus:border-[rgb(var(--theme-primary))] focus:ring-0",
        "active:border-[rgb(var(--theme-primary))] active:brightness-90",
      )}
      style={dynStyles}
    >
      {isLoading ? <LoadingDots /> : children}
    </button>
  );
}
