import cn from "classnames";
import type { ComicAsgnInfo, ComicInfo } from "../../types/comic";

type Props = {
  comicInfo: ComicInfo;
  assignments: ComicAsgnInfo[];
};

const roles: { label: string; key: keyof ComicAsgnInfo }[] = [
  { label: "翻译", key: "isTranslator" },
  { label: "校对", key: "isProofreader" },
  { label: "嵌字", key: "isTypesetter" },
  { label: "修图", key: "isRedrawer" },
  { label: "审核", key: "isReviewer" },
];

const getAssigneesByRole = (
  assignments: ComicAsgnInfo[],
  roleKey: keyof ComicAsgnInfo,
) => {
  return assignments
    .filter((asgn) => asgn[roleKey])
    .map((asgn) => asgn.assigneeNickname)
    .join("、");
};

export default function ComicExpand({ comicInfo, assignments }: Props) {
  const mockImages = Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    url: `https://picsum.photos/seed/${i + 100}/600/800`,
  }));

  return (
    <div
      className={cn(
        "w-[660px] rounded-lg bg-white shadow-2xl",
        "border border-slate-300 ring-1 ring-black/10",
        "relative flex flex-col overflow-hidden font-sans",
      )}
    >
      {/* 上部：图片展示区 */}
      <div
        className={cn("bg-slate-50 pt-2 pb-1", "border-b border-slate-200/60")}
      >
        <div
          className={cn(
            "flex gap-2 overflow-x-auto px-2 pb-1",
            "scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent",
          )}
        >
          {mockImages.map((img) => (
            <div
              key={img.id}
              className={cn(
                "h-[240px] w-[180px] shrink-0 rounded",
                "overflow-hidden border border-slate-200",
                "bg-white shadow-sm",
              )}
            >
              <img
                src={img.url}
                alt="preview"
                className={cn(
                  "h-full w-full object-cover",
                  "pointer-events-none select-none",
                )}
              />
            </div>
          ))}
          <div className="h-full w-4 shrink-0" />
        </div>
      </div>

      {/* 下部：分工区域 */}
      <div className={cn("flex-1 bg-white px-8 py-3")}>
        {/* 标题 */}
        <h1 className={cn("mb-2 truncate text-sm font-bold text-slate-900")}>
          {comicInfo.title}
        </h1>

        {/* 五行分工列表 */}
        <div className="space-y-0.5 text-xs">
          {roles.map((role) => {
            const names = getAssigneesByRole(assignments, role.key);
            return (
              <div key={role.key} className="flex items-center">
                <span
                  className={cn("w-10 shrink-0 font-medium text-slate-400")}
                >
                  {role.label}
                </span>
                <span className="mx-2 text-slate-200">|</span>
                <div className={cn("flex-1 truncate text-slate-700")}>
                  {names || (
                    <span className={cn("font-light text-slate-300 italic")}>
                      尚未分配
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
