import cn from "classnames";
import { useState } from "react";

type Variant = "mist" | "rose" | "cloud";

type Props = {
  /** 按钮文本内容 */
  children?: React.ReactNode;
  /** 受控状态：是否选中 */
  checked?: boolean;
  /** 非受控初始状态 */
  defaultChecked?: boolean;
  /** 状态变更回调 */
  onChange?: (checked: boolean) => void;
  /** 自然风格变体 */
  variant?: Variant;
  /** 是否禁用 */
  disabled?: boolean;
  /** 外部注入类名 */
  className?: string;
  /** 最小宽度 (rem) */
  minWidth?: number;
};

function StatusPoint({ isChecked }: { isChecked: boolean }) {
  return (
    <span
      className={cn(
        "h-2 w-2 rounded-full ring-offset-1 transition-all duration-300",
        // False: 空心
        !isChecked && "border-[1.5px] border-current bg-transparent opacity-50",
        // True: 实心 (使用 current 继承文本色)
        isChecked && "scale-110 bg-current shadow-sm",
      )}
    />
  );
}

export default function NatureSwitchButton({
  children,
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  variant = "mist",
  disabled = false,
  className,
  minWidth = 5,
}: Props) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isChecked =
    controlledChecked !== undefined ? controlledChecked : internalChecked;

  const handleClick = () => {
    if (disabled) return;
    const nextValue = !isChecked;
    if (controlledChecked === undefined) {
      setInternalChecked(nextValue);
    }
    onChange?.(nextValue);
  };

  // 基础样式分类块
  const baseClasses =
    "relative inline-flex items-center justify-center gap-2.5";
  const layoutClasses =
    "rounded-md px-4 py-1 text-sm font-semibold tracking-wide";
  const transitionClasses =
    "outline-none transition-all duration-300 ease-in-out";
  const interactionClasses = !disabled
    ? "cursor-pointer active:scale-95"
    : "cursor-not-allowed opacity-40 grayscale-[0.3]";

  // 变体逻辑拆分
  const variantClasses = {
    mist: [
      "border-green-200/50", // 固定 Border
      isChecked
        ? "bg-green-100 text-green-800"
        : "bg-green-50/50 text-green-600/70 hover:bg-green-100/50",
    ],
    rose: [
      "border-rose-200/50",
      isChecked
        ? "bg-rose-100 text-rose-800"
        : "bg-rose-50/50 text-rose-500/70 hover:bg-rose-100/50",
    ],
    cloud: [
      "border-sky-200/50",
      isChecked
        ? "bg-sky-100 text-sky-800"
        : "bg-sky-50/50 text-sky-600/70 hover:bg-sky-100/50",
    ],
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      style={{ minWidth: `${minWidth}rem` }}
      className={cn(
        baseClasses,
        layoutClasses,
        transitionClasses,
        interactionClasses,
        "border-2", // 核心要求：始终 border-2
        variantClasses[variant],
        className,
      )}
    >
      <StatusPoint isChecked={isChecked} />
      <span className="select-none">{children}</span>
    </button>
  );
}
