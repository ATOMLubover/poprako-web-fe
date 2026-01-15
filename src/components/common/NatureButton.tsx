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
  /** 以 rem 为单位，默认 15 */
  fontSize?: number;
  /** 以 rem 为单位，默认 50 */
  minWidth?: number;
  /** 注入的属性类 */
  className?: string;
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
    className = "",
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
    minWidth: `${minWidth}rem`,
    fontSize: `${fontSize}rem`,
  };

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled || isLoading}
      className={cn(
        "relative inline-flex items-center justify-center",
        "rounded-lg px-3 py-1 font-medium",
        "cursor-pointer border transition-all duration-300 ease-in-out outline-none",

        variant === "mist" && "theme-mist",
        variant === "rose" && "theme-rose",
        variant === "cloud" && "theme-cloud",

        "bg-(--theme-secondary)",
        "text-(--theme-primary)",
        "border-(--theme-border)",
        "shadow-sm",

        "hover:bg-(--theme-hover)",
        "hover:border-(--theme-border-hover)",
        "hover:scale-[1.01]",
        "hover:shadow-md",

        "active:scale-[0.97] active:brightness-95",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale-50",

        className,
      )}
      style={dynStyles}
    >
      {/** 为了布局稳定，固定大小 */}
      <div className="flex h-4 items-center justify-center">
        {isLoading ? <LoadingDots /> : children}
      </div>
    </button>
  );
}
