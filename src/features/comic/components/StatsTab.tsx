import cn from "classnames";

export type Status = "completed" | "in_progress" | "not_started";

export type Props = {
  /** 统计信息标题  */
  title: string;
  /** 展示值  */
  value: string | number;
  /** 状态，用于切换风格 */
  status: Status;
};

// 以上方为大大的 value，下面为 title 的统计信息标签组件
export default function StatsTab(props: Props) {
  let borderColor = "";
  switch (props.status) {
    case "completed":
      borderColor = "border-emerald-400";
      break;
    case "in_progress":
      borderColor = "border-amber-400";
      break;
    case "not_started":
      borderColor = "border-slate-300";
      break;
  }

  let backgroundClass = "";
  switch (props.status) {
    case "completed":
      backgroundClass = "bg-emerald-50";
      break;
    case "in_progress":
      backgroundClass = "bg-amber-50";
      break;
    case "not_started":
      backgroundClass = "bg-slate-50";
      break;
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center",
        "h-full w-full px-2 py-1.5",
        "rounded-lg shadow-sm shadow-slate-200",
        borderColor,
        "border-2",
        backgroundClass,
      )}
    >
      {/** 大 value  */}
      <span className="text-base font-bold text-slate-800">{props.value}</span>
      {/** 小 title  */}
      <span className="text-xs font-medium text-slate-500">{props.title}</span>
    </div>
  );
}
