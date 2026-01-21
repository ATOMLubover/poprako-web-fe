import type { Phase, Status } from "../types/progressTag";
import cn from "classnames";

type Props = {
  phase: Phase;
  status: Status;
};

export default function ProgressTag({ phase, status }: Props) {
  const statusStyles = (status: Status) => {
    switch (status) {
      case "completed":
        return "border-emerald-400 bg-emerald-50";
      case "in_progress":
        return "border-amber-400 border-amber-400";
      case "not_started":
        return "border-slate-300 border-slate-300";
    }
  };

  const phaseText = (phase: Phase) => {
    switch (phase) {
      case "translating":
        return "翻译";
      case "proofreading":
        return "校对";
      case "typesetting":
        return "嵌字";
      case "reviewing":
        return "监修";
      case "uploading":
        return "上传";
    }
  };

  return (
    <div
      className={cn(
        "rounded-sm border-2 px-1 py-0.5 text-[12px] font-medium",
        "flex flex-col items-center justify-center",
        "h-7 w-8",
        statusStyles(status),
      )}
    >
      {phaseText(phase)}
    </div>
  );
}
