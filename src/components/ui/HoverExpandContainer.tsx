import { useEffect, useRef, useState, type ReactNode } from "react";
import cn from "classnames";
import { AnimatePresence } from "motion/react";

type Props = {
  layoutId: string;
  renderThumbnail: (layoutId: string) => ReactNode;
  renderExpanded: (layoutId: string) => ReactNode;
  // 可选的悬浮延迟，单位毫秒，默认为 500ms
  hoverDelay?: number;
};

// 这个组件负责处理悬浮展开的逻辑，具体展示内容由父组件通过 renderThumbnail 和 renderExpanded 提供
// 注意，这个组件的宽高采取 full，所以需要额外一个 wrapper 来限制它的尺寸
export default function HoverExpandContainer({
  layoutId,
  renderThumbnail,
  renderExpanded,
  hoverDelay = 500,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    timerRef.current = setTimeout(() => {
      setIsExpanded(true);
    }, hoverDelay);
  };
  const handleMouseLeave = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsExpanded(false);
  };

  // 清理函数
  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  return (
    <div
      className={cn("relative", "h-full w-full")}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/** 添加退出的效果 */}
      <AnimatePresence>
        {isExpanded ? renderExpanded(layoutId) : renderThumbnail(layoutId)}
      </AnimatePresence>
    </div>
  );
}
