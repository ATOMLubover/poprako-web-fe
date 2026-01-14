import cn from "classnames";

export default function LoadingDots() {
  const defaultDotStyle = cn(
    "w-3 h-3 rounded-full",
    "bg-blue-300",
    "animate-[dot-pulse_1s_infinite_ease-in-out]",
  );

  return (
    <div
      className={cn(
        "flex items-center justify-center space-x-1",
        "min-h-4 bg-transparent p-2",
      )}
    >
      <div className="flex items-center justify-center gap-2">
        {/* 三个跳动的点 */}
        <div className={defaultDotStyle}></div>
        <div className={cn(defaultDotStyle, "[animation-delay:0.2s]")}></div>
        <div className={cn(defaultDotStyle, "[animation-delay:0.4s]")}></div>
      </div>

      {/* 注入动画关键帧 */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes dot-pulse {
                0%, 100% {
                    transform: scale(0.5);
                    opacity: 0.3;
                }
                50% {
                    transform: scale(1);
                    opacity: 1;
                }
            }
          `,
        }}
      />
    </div>
  );
}
