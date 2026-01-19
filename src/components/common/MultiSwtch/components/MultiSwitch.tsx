import { useState } from "react";
import type { SwitchOption } from "../types/multiSwitch";

type Props<T> = {
  options: SwitchOption<T>[];
  activeId?: T;
  defaultId: T;
  onChange?: (id: T) => void;
  isDisabled?: boolean;
  /** 单位 rem，默认 0.9 */
  fontSize?: number;
  /** 单位 rem，默认 20 */
  minWidth?: number;
  className?: string;
};

export default function MultiSwitch<T>({
  options = [],
  activeId,
  defaultId,
  onChange,
  isDisabled = false,
  fontSize = 0.9,
  minWidth = 20,
  className = "",
}: Props<T>) {
  // 内部状态仅在非受控模式下使用
  const [internalId, setInternalId] = useState<T>(() => {
    return defaultId;
  });

  const currentId = activeId !== undefined ? activeId : internalId;

  // 获取当前索引用于滑块动画
  const currentIndex = options.findIndex((opt) => opt.id === currentId);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  const handleToggle = (id: T) => {
    if (isDisabled) return;

    if (activeId === undefined) {
      setInternalId(id);
    }

    onChange?.(id);
  };

  const itemCount = options.length;
  const sliderWidth = 100 / (itemCount || 1);
  const transformX = safeIndex * 100;

  return (
    <div
      style={{
        fontSize: `${fontSize}rem`,
        minWidth: `${minWidth}rem`,
      }}
      className={`relative flex cursor-pointer items-center rounded-xl border border-slate-200 bg-slate-100 p-1 shadow-inner transition-all duration-300 ease-in-out outline-none select-none ${isDisabled ? "cursor-not-allowed opacity-50" : "hover:shadow-md active:scale-[0.99]"} ${className} `}
    >
      {/* 文本层 */}
      <div className="relative z-10 flex w-full">
        {options.map((option, idx) => {
          const isActive = option.id === currentId;
          return (
            <div
              key={idx}
              onClick={() => handleToggle(option.id)}
              className={`flex flex-1 items-center justify-center truncate px-2 py-2 text-center transition-all duration-300 ${isActive ? "font-bold text-slate-900" : "font-medium text-slate-400 hover:text-slate-600"} `}
            >
              {option.label}
            </div>
          );
        })}
      </div>

      {/* 滑块 */}
      <div
        className="pointer-events-none absolute top-1 bottom-1 left-1 transition-transform duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)]"
        style={{
          width: `calc(${sliderWidth}% - 8px)`,
          transform: `translateX(${transformX}%)`,
        }}
      >
        <div className="h-full w-full rounded-lg border border-slate-200 bg-white shadow-sm" />
      </div>
    </div>
  );
}
