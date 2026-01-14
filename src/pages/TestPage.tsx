import type { BarArgs } from "@/components/common/MultiProgressBar";
import cn from "classnames";
import MultiProgressBar from "@/components/common/MultiProgressBar";

export default function TestPage() {
  const overlappingBars: BarArgs[] = [
    { progressPercent: 90, barColorClass: "bg-slate-300" }, // Bottom Layer
    { progressPercent: 65, barColorClass: "bg-blue-500" }, // Middle Layer
    { progressPercent: 30, barColorClass: "bg-emerald-500" }, // Top Layer
  ];

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      <MultiProgressBar bars={overlappingBars}/>
    </div>
  );
}
