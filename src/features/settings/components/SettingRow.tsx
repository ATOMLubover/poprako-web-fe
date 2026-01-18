import cn from "classnames";
import type { LucideIcon } from "lucide-react";

type Props = {
  /** 图标 */
  icon: LucideIcon;
  /** 标题 */
  title: string;
  /** 可选的解释 */
  description?: string;
  /** 右对齐使用的子节点 */
  children?: React.ReactNode;
  /** 点击回调 */
  onClick?: () => void;
};

export default function SettingRow({
  icon: Icon,
  title,
  description,
  children,
  onClick,
}: Props) {
  return (
    <div
      className={cn(
        "h-13 w-full px-2 py-1",
        "flex items-center justify-center",
        "transition-all duration-200 ease-in-out",
        "cursor-pointer hover:bg-gray-50",
      )}
      onClick={onClick}
    >
      {/** 图标和标题左对齐显示 */}
      <div className="flex items-center space-x-4">
        {/* 图标区域 */}
        <div className={cn("rounded-lg p-2", "text-blue-600")}>
          <Icon />
        </div>

        {/* 文字区域 */}
        <div className="flex flex-col">
          <span className={cn("text-sm font-medium text-gray-900")}>
            {title}
          </span>
          {description && (
            <span className="text-xs leading-relaxed text-gray-500">
              {description}
            </span>
          )}
        </div>
      </div>

      {/** 传入的 children 右对齐显示 */}
      <div className="flex items-center text-gray-400">{children}</div>
    </div>
  );
}
