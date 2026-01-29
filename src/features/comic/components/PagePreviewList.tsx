import LazyImage from "@/components/common/LazyImage";
import type { ComicPageInfo } from "../types/comic";
import cn from "classnames";

type Props = {
  pages: ComicPageInfo[];
};

/**
 * 页面预览列表
 * 横向滚动展示所有页面的图片
 */
export default function PagePreviewList({ pages }: Props) {
  if (pages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400">
        暂无页面
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-x-auto overflow-y-hidden">
      <div className="flex h-full gap-4 p-4">
        {pages.map((page) => (
          <div
            key={page.id}
            className={cn(
              "relative shrink-0 overflow-hidden rounded-lg border-2 border-gray-200",
              "transition-all hover:border-gray-400 hover:shadow-lg",
            )}
            style={{ height: "calc(100% - 2rem)", aspectRatio: "0.7" }}
          >
            {/* 页码标签 */}
            <div className="absolute top-2 left-2 z-10 rounded bg-black/60 px-2 py-1 text-xs text-white">
              P{page.index}
            </div>

            {/* 图片 */}
            <LazyImage
              src={page.ossUrl}
              alt={`第 ${page.index} 页`}
              className="h-full w-full"
            />

            {/* 统计信息 */}
            <div className="absolute right-2 bottom-2 left-2 rounded bg-white/90 px-2 py-1 text-xs backdrop-blur-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  框内: {page.inboxUnitCount}
                </span>
                <span className="text-gray-600">
                  框外: {page.outboxUnitCount}
                </span>
              </div>
              <div className="mt-0.5 flex justify-between">
                <span className="text-blue-600">
                  已翻译: {page.translatedUnitCount}
                </span>
                <span className="text-green-600">
                  已校对: {page.provedUnitCount}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
