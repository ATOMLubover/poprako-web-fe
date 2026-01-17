import React from "react";
import cn from "classnames";
import SidebarItem from "./SidebarItem";

type Props = {
  /** 所有的 nav items */
  children: React.ReactNode;
  /** 标题部分 */
  header?: React.ReactNode;
  /** 底部部分 */
  footer?: React.ReactNode;
  /** 主内容条目 */
  items?: (typeof SidebarItem)[];
  /** 注入的样式类 */
  className?: string;
};

export default function SidebarContainer({
  children,
  header,
  footer,
  className,
}: Props) {
  return (
    <nav
      className={cn(
        "peer fixed top-0 left-0 z-50 flex h-full flex-col border-r border-slate-200 bg-white",
        "w-14 hover:w-50",
        "transition-[width] duration-400 ease-[cubic-bezier(0.25,1,0.5,1)]",
        "hover:shadow-[10px_0_30px_rgba(46,60,51,0.03)]",
        "group",
        className,
      )}
    >
      {/* Header 区块 (Logo) */}
      {header && (
        <div
          className={cn(
            "flex h-20 shrink-0 items-center",
            "overflow-hidden px-2 whitespace-nowrap",
          )}
        >
          {header}
        </div>
      )}

      {/* Main List 区块，应该禁止出现滚动 */}
      <div
        className={cn(
          "scrollbar-none flex flex-1 flex-col",
          "overflow-x-hidden overflow-y-auto px-2 py-2",
        )}
      >
        {children}
      </div>

      {/* Footer 区块 (Settings) */}
      {footer && (
        <div className="w-full border-t border-[#e9edea] px-2 py-4">
          {footer}
        </div>
      )}
    </nav>
  );
}
