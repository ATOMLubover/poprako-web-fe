import cn from "classnames";
import type { ComicBrief } from "../types/comic";
import StatsTab, { type Status } from "./StatsTab";

import mockCover from "@/../mock/cover_miseyari_01_0001.jpg";
import {
  getProofreadingStatus,
  getReviewingStatus,
  getTranslationStatus,
  getTypesettingStatus,
} from "../utils/progressStatus";

const toStatusCn = (status: Status) => {
  switch (status) {
    case "completed":
      return "已完成";
    case "in_progress":
      return "进行中";
    case "not_started":
      return "未开始";
  }
};

export type Props = {
  /** 漫画简略信息  */
  brief: ComicBrief;
};

/// 简略漫画信息卡片组件，显示漫画封面和基本信息
export default function BriefComicCard(props: Props) {
  const brief = props.brief!;

  const translationStatus = getTranslationStatus(brief);
  const proofreadingStatus = getProofreadingStatus(brief);
  const typesettingStatus = getTypesettingStatus(brief);
  const reviewingStatus = getReviewingStatus(brief);

  const translationStatusCn = toStatusCn(translationStatus);
  const proofreadingStatusCn = toStatusCn(proofreadingStatus);
  const typesettingStatusCn = toStatusCn(typesettingStatus);
  const reviewingStatusCn = toStatusCn(reviewingStatus);

  return (
    <div
      className={cn(
        "flex flex-col",
        "rounded-sm border border-slate-300 shadow-sm",
        "h-34 w-60",
        "bg-white",
      )}
    >
      {/** 上部：封面和统计数据 */}
      <div
        className={cn(
          "flex flex-row",
          "rounded-sm border border-slate-300 shadow-sm",
          "h-38 w-60",
          "bg-white",
        )}
      >
        {/** 左侧：封面图像容器 */}
        <div
          className={cn(
            "flex flex-col overflow-hidden",
            "border-r-2 border-gray-300 px-1 py-1",
          )}
        >
          <img className="h-full" src={mockCover} />
        </div>

        {/**  右侧：breif 中的统计数据 */}
        <div className="flex min-w-0 flex-1 flex-col justify-center px-2 py-2">
          <div
            className={cn(
              "mb-2 text-center text-[0.75rem]",
              "line-clamp-3 leading-tight wrap-break-word",
            )}
          >
            [{brief.worksetIndex}-{brief.index}]【{brief.author}】{brief.title}
          </div>
          <div className="grid grid-cols-2 gap-1.5 px-1 py-1">
            <StatsTab
              title="翻译"
              value={translationStatusCn}
              status={translationStatus}
            />
            <StatsTab
              title="校对"
              value={proofreadingStatusCn}
              status={proofreadingStatus}
            />
            <StatsTab
              title="嵌字"
              value={typesettingStatusCn}
              status={typesettingStatus}
            />
            <StatsTab
              title="监修"
              value={reviewingStatusCn}
              status={reviewingStatus}
            />
          </div>
        </div>
      </div>

      {/** 下部：发布情况 */}
    </div>
  );
}
