import cn from "classnames";
import { useNavigate } from "react-router-dom";
import type { ComicBrief } from "../types/comic";
import ProgressTag from "./ProgressTag";
import { getTranslatingStatus } from "../utils/comic";
import {
  getProofreadingStatus,
  getReviewingStatus,
  getTypesettingStatus,
  getUploadingStatus,
} from "../utils/progressStatus";

type Props = {
  brief: ComicBrief;
};

export default function ComicBriefCard({ brief }: Props) {
  const navigate = useNavigate();
  const entireTitle = `[${brief.worksetIndex}-${brief.index}]【${brief.author}】${brief.title}`;

  const handleClick = () => {
    navigate(`/comic-panel/detail/${brief.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group relative flex h-[80px] w-[560px] flex-col justify-between overflow-hidden rounded-lg",
        "box-border border-2 border-gray-200 bg-white px-4 py-3",
        "cursor-pointer",
        "hover:-translate-y-0.5 hover:border-gray-400/50 hover:shadow-md",
        "transition-duration-400 transition-all",
        "active:bg-gray-100",
      )}
    >
      {/** 第一行，放置标题和分工进度 */}
      <div className={cn("flex items-center")}>
        {/** 标题最多两行，超过两行时使用多行截断（webkit 多行 clamp） */}
        <span
          className="max-w-60 overflow-hidden text-left text-[18px] leading-tight font-semibold"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {entireTitle}
        </span>

        {/** 右对齐，显示五个进度阶段 */}
        <div className="ml-auto grid w-[210px] grid-cols-5 gap-1 space-x-1">
          <ProgressTag
            phase="translating"
            status={getTranslatingStatus(brief)}
          />
          <ProgressTag
            phase="proofreading"
            status={getProofreadingStatus(brief)}
          />
          <ProgressTag
            phase="typesetting"
            status={getTypesettingStatus(brief)}
          />
          <ProgressTag phase="reviewing" status={getReviewingStatus(brief)} />
          <ProgressTag phase="uploading" status={getUploadingStatus(brief)} />
        </div>
      </div>
    </div>
  );
}
