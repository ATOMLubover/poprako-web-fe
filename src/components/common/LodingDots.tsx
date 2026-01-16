import cn from "classnames";

type Props = {
  className?: string;
};

export default function LoadingDots({ className = "" }: Props) {
  const dotStyle = cn(
    "h-1.5 w-1.5 rounded-full",
    "bg-current",
    "animate-[dot-pulse_1s_infinite_ease-in-out]",
  );

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-2",
        "px-1",
        className,
      )}
    >
      <span className={dotStyle} />
      <span className={cn(dotStyle, "[animation-delay:0.15s]")} />
      <span className={cn(dotStyle, "[animation-delay:0.3s]")} />

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes dot-pulse {
              0%,100% { transform: scale(0.6); opacity: 0.35 }
              50% { transform: scale(1); opacity: 1 }
            }
          `,
        }}
      />
    </span>
  );
}
