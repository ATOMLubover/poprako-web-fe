import { useEffect, useState } from "react";
import { getComicCover } from "../../api/page";
import type { ComicBrief } from "../../types/comic";
import cn from "classnames";
import LoadingDots from "@/components/common/LodingDots";
import { formatComicTitle, getComicLastUpdatedAt } from "../../utils/comic";
import { useToast } from "@/components/common/NotificationToast";

type Props = {
  comicBrief: ComicBrief;
  // 上报点击事件，供父组件处理，如导航到漫画详情页
  onClick: () => void;
};

const ComicCover = (coverUrl: string, isCoverLoaded: boolean) => {
  if (!isCoverLoaded) {
    return <LoadingDots />;
  }

  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt="封面"
        className={cn("h-full w-full", "object-cover")}
      />
    );
  }

  return (
    <span className={cn("text-mono text-xs", "text-gray-500")}>封面未上传</span>
  );
};

// 纯展示组件，不负责数据获取和状态管理
//
// 仅展示封面、标题、作者等基本信息
// 悬浮一段一时间后，展开悬浮窗展示更多信息，主要是分工
export default function ComicThumbnail({ comicBrief, onClick }: Props) {
  const { showToast } = useToast();

  const [coverUrl, setCoverUrl] = useState<string>("");
  const [isCoverLoaded, setIsCoverLoaded] = useState(false);

  const loadCoverUrl = async (comicId: string) => {
    try {
      const coverInfo = await getComicCover(comicId);

      setCoverUrl(coverInfo.ossUrl || "");
    } catch (error) {
      console.error("Failed to load comic cover:", error);

      showToast("error", "封面加载失败", 3000);
    } finally {
      setIsCoverLoaded(true);
    }
  };

  // 初始化时加载封面 URL
  useEffect(() => {
    loadCoverUrl(comicBrief.id);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comicBrief.id]);

  const lastUpdatedAt = getComicLastUpdatedAt(comicBrief);

  const getStatusConfig = (
    startedAt: Date | null | undefined,
    completedAt: Date | null | undefined,
  ) => {
    if (completedAt)
      return {
        color: "text-green-600",
        bg: "bg-green-100",
        label: "已完成",
      };
    if (startedAt)
      return {
        color: "text-blue-600",
        bg: "bg-blue-100",
        label: "进行中",
      };
    return {
      color: "text-gray-400",
      bg: "bg-gray-100",
      label: "未开始",
    };
  };

  const mainStages = [
    {
      key: "翻译",
      start: comicBrief.translatingStartedAt || null,
      end: comicBrief.translatingCompletedAt || null,
    },
    {
      key: "校对",
      start: comicBrief.proofreadingStartedAt || null,
      end: comicBrief.proofreadingCompletedAt || null,
    },
    {
      key: "嵌字",
      start: comicBrief.typesettingStartedAt || null,
      end: comicBrief.typesettingCompletedAt || null,
    },
    { key: "监修", start: null, end: comicBrief.reviewingCompletedAt || null },
  ];

  return (
    <div
      className={cn(
        "flex h-40 w-[480px] cursor-pointer overflow-hidden rounded-md border-2 bg-white transition-all duration-300",
        "border-slate-200 hover:-translate-y-0.5 hover:border-emerald-200/80 hover:shadow-sm",
      )}
      onClick={onClick}
    >
      {/** 左侧放置封面，右侧放置标题和作者以及进度 */}
      <div
        className={cn(
          "relative flex h-full w-32 shrink-0 items-center justify-center overflow-hidden",
          "border-r border-r-gray-200 bg-white",
        )}
      >
        {/** 封面容器 */}
        {ComicCover(coverUrl, isCoverLoaded)}

        {/** 元数据 */}
        <div
          className={cn(
            "absolute top-2 left-2 flex items-center justify-center",
            "rounded bg-gray-800/50 px-1.5 py-0.5 font-mono text-[12px] text-white backdrop-blur-sm",
          )}
        >
          {comicBrief.worksetIndex}-{comicBrief.index}
        </div>
      </div>

      {/** 右侧信息部分，需要占满剩余空间，因此设置 flex-1 和 min-w-0 */}
      <div className={cn("flex min-w-0 flex-1 flex-col p-3")}>
        {" "}
        {/* 添加 min-w-0 确保正确截断 */}
        <div className={cn("flex w-full flex-col")}>
          {/** 标题部分，使用 line-clamp-2 限制两行显示 */}
          <div className={cn("mb-1 h-11 overflow-hidden")}>
            {" "}
            {/* 添加 h-11 和 overflow-hidden */}
            <h3
              className={cn(
                "line-clamp-2 text-[15px] leading-[1.4] font-bold break-all",
                "text-gray-900 transition-colors group-hover:text-blue-600",
              )}
            >
              {formatComicTitle(comicBrief)}
            </h3>
          </div>

          {/** 更新时间等元数据，右对齐 */}
          <div
            className={cn(
              "flex w-full items-center justify-end text-[11px] text-gray-400",
            )}
          >
            {lastUpdatedAt && (
              <div className={cn("flex flex-shrink-0 items-center")}>
                <span>上次更新：{lastUpdatedAt.toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
        {/** 进度标签部分 */}
        <div className={cn("mt-auto pt-2")}>
          {comicBrief.uploadingCompletedAt ? (
            <div
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-lg",
                "bg-green-500 py-1 text-white",
              )}
            >
              <span className={cn("text-[12px] font-bold tracking-wider")}>
                已上传
              </span>
            </div>
          ) : (
            <div className={cn("grid grid-cols-2 gap-1.5")}>
              {mainStages.map((stage, index) => {
                const config = getStatusConfig(stage.start, stage.end);
                return (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center justify-between rounded-md border px-2 py-1",
                      config.bg,
                      config.color,
                      "border-transparent transition-all group-hover:border-current/10",
                    )}
                  >
                    <span className={cn("text-[12px] font-bold")}>
                      {stage.key}
                    </span>
                    <div className={cn("flex items-center gap-1")}>
                      <span className={cn("text-[12px] opacity-80")}>
                        {config.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
