import cn from "classnames";
import type { Option } from "../types/option";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  hintText: string;
  options: Option[];
  /** 父组件传递的受控值 */
  currValue?: string;
  onChange?: (opt: Option) => void;
  /** 最大高度，以 tailwind 单位为单位 */
  maxHeight?: number;
  className?: string;
};

export default function NatureSelect({
  hintText,
  options,
  currValue,
  onChange,
  maxHeight = 8,
  className = "",
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );

  // 逻辑处理：判断受控状态并获取选中对象
  const isControlled = currValue !== undefined;
  const activeId = isControlled ? currValue : internalSelectedId;
  const selectedOption = options.find((opt) => opt.id === activeId) || null;

  // 用于处理点击外部直接关闭的逻辑
  const containerRef = useRef<HTMLDivElement>(null);

  // 交互逻辑：点击外部自动关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 交互逻辑：选择处理
  const handleSelect = (option: Option) => {
    if (!isControlled) {
      setInternalSelectedId(option.id);
    }

    setIsOpen(false);

    if (onChange) {
      onChange(option);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full font-sans text-sm", className)}
    >
      {/* 触发器按钮 */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-full w-full items-center justify-between px-4 py-1",
          "rounded-lg font-medium outline-none",
          "transform-gpu border-2 transition-colors duration-300 ease-in-out",
          // 基础色调：淡白色与石板灰
          "border-slate-300/60 bg-slate-50/50 text-slate-700 shadow-sm",
          // 悬停效果：极其微弱的加深和缩放
          "hover:border-slate-350/70 hover:bg-white hover:shadow-md",
          {
            "border-slate-300 bg-white shadow-md": isOpen,
          },
        )}
      >
        <span
          className={cn("truncate", {
            "font-normal text-slate-400": !selectedOption,
          })}
        >
          {selectedOption ? selectedOption.text : hintText}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform duration-300",
            { "rotate-180": isOpen },
          )}
        />
      </button>

      {/* 下拉菜单列表 */}
      <div
        className={cn(
          "absolute z-50 mt-2 w-full overflow-hidden",
          "origin-top transform-gpu rounded-xl border transition-all duration-300 ease-in-out",
          // 下拉框色调：纯白底色，浅灰边框，较深阴影提升层次
          "border-slate-200/80 bg-white shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]",
          {
            "translate-y-0 scale-100 opacity-100": isOpen,
            "pointer-events-none -translate-y-2 scale-95 opacity-0": !isOpen,
          },
        )}
      >
        <div
          className="scrollbar-thin scrollbar-thumb-slate-200 overflow-y-auto py-1"
          style={{ maxHeight: `${maxHeight}rem` }}
        >
          {options.map((option) => {
            const isSelected = activeId === option.id;
            return (
              <div
                key={option.id}
                onClick={() => handleSelect(option)}
                className={cn(
                  "flex transform-gpu cursor-pointer items-center justify-between px-4 py-2.5 transition-colors duration-300 ease-in-out",
                  "text-slate-600",
                  {
                    // 选中项：淡淡的灰色背景，不抢眼但有区分度
                    "bg-slate-100/80 font-semibold text-slate-900": isSelected,
                    "hover:bg-slate-50 hover:text-slate-800": !isSelected,
                  },
                )}
              >
                <span className="truncate">{option.text}</span>
                {isSelected && <Check className="h-3.5 w-3.5" />}
              </div>
            );
          })}
          {options.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              无可用选项
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
