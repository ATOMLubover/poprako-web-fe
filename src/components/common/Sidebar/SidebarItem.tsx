import cn from "classnames";
import type { LucideIcon } from "lucide-react";

type Props = {
  /** 图标 */
  icon: LucideIcon;
  /** 标签文本 */
  label: string;
  /** 是否为激活状态 */
  isActive?: boolean;
  /** 点击事件处理器 */
  onClick?: () => void;
  /** 额外的 CSS 类 */
  className?: string;
};

export default function SidebarItem({
  icon: Icon,
  label,
  isActive,
  onClick,
  className,
}: Props) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group/item relative flex h-11 w-full items-center rounded-lg px-3",
        "border border-transparent transition-all duration-200 ease-in-out",
        "outline-none focus:ring-2 focus:ring-[#c8e6c9]/50",
        isActive
          ? "border-[#c8e6c9] bg-[#e3f2e5] text-[#2e5c33]"
          : "text-[#7a8c80] hover:bg-[#f0f4f1] hover:text-[#2e3c33]",
        "overflow-hidden whitespace-nowrap",
        className,
      )}
    >
      {/* 图标容器：固定宽度以确保对齐 */}
      <span className="flex min-w-4 items-center justify-center">
        <Icon
          size={20}
          className={cn(
            "transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)]",
            "group-hover/item:scale-110 group-hover/item:-rotate-6", // 悬停时的俏皮弹跳
            // isActive && "fill-current opacity-10",
          )}
        />
      </span>

      {/* 文本标签：使用外层 group (Sidebar) 控制显示 */}
      <span
        className={cn(
          "ml-2 text-sm font-medium tracking-wide",
          "-translate-x-2 opacity-0",
          "transition-all delay-75 duration-300",
          // 核心交互：当 Sidebar 展开时才显示文字
          "group-hover:translate-x-0 group-hover:opacity-100",
        )}
      >
        {label}
      </span>
    </button>
  );
}
