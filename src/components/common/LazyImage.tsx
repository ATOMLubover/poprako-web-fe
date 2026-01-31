import cn from "classnames";
import { useState, useEffect } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import LoadingDots from "./LodingDots";

type Props = {
  src?: string; // 允许 src 为可选，未提供时显示占位
  alt?: string;
  className?: string;
  onClick?: () => void;
};

/**
 * 懒加载图片组件
 * - 如果 src 为 undefined/空，显示"图片未上传"占位
 * - 进入视口后才加载图片，未加载时显示 LoadingDots
 * - 加载失败时显示居中的"加载失败"提示
 */
export default function LazyImage({ src, alt, className, onClick }: Props) {
  const [ref, isVisible] = useIntersectionObserver<HTMLDivElement>();
  const [hasError, setHasError] = useState(false);

  // 当 src 变化时，重置错误状态
  useEffect(() => {
    setHasError(false);
  }, [src]);

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden bg-gray-50",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      {!src || src.trim() === "" ? (
        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
          图片未上传
        </div>
      ) : isVisible ? (
        hasError ? (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
            加载失败
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-contain"
            loading="lazy"
            onError={() => setHasError(true)}
          />
        )
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <LoadingDots />
        </div>
      )}
    </div>
  );
}
