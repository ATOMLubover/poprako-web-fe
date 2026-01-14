import cn from "classnames";

export type BarArgs = {
  progressPercent: number;
  barColorClass?: string;
};

export type Props = {
  bars: BarArgs[];
  /** 以像素为单位，整个进度条容器的宽度，默认 300 px */
  width?: number;
  /** 以像素为单位，整个进度条容器的高度，默认 8 px */
  height?: number;
};

export default function MultiProgressBar(props: Props) {
  const { bars = [], width = 300, height = 8 } = props;

  return (
    // Container background.
    <div
      className={cn(
        "relative flex",
        "overflow-hidden rounded-sm bg-gray-200",
        "shadow-sm shadow-slate-200",
        "border-2 border-slate-400",
      )}
      style={{
        height,
        width,
      }}
    >
      {bars.map((bar, index) => {
        const width = Math.max(0, Math.min(100, bar.progressPercent));

        const colorStyle = bar.barColorClass || "bg-blue-500";

        return (
          <div
            key={index}
            style={{
              width: `${width}%`,
              zIndex: index + 1,
            }}
            className={cn(
              "absolute top-0 left-0 h-full",
              "transition-all duration-500 ease-in-out",
              colorStyle,
            )}
          />
        );
      })}
    </div>
  );
}
