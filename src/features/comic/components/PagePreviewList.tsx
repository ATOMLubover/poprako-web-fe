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
      {/* 复制并按 index 升序排序，防止父组件/后端未保证顺序 */}
      <div className="flex h-full gap-4 p-4">
        {[...pages]
          .sort((a, b) => a.index - b.index)
          .map((page) => {
            // 计算进度百分比
            const total = page.inboxUnitCount || 1; // 防止除以 0
            const translatedPercent = (page.translatedUnitCount / total) * 100;
            const provedPercent = (page.provedUnitCount / total) * 100;

            return (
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

                {/* 图片 - ossUrl 可能为 undefined，LazyImage 会显示占位 */}
                <LazyImage
                  src={page.ossUrl}
                  alt={`第 ${page.index} 页`}
                  className="h-full w-full"
                />

                {/* 多进度条 */}
                <div
                  className="absolute right-2 bottom-2 left-2"
                  title={`已翻译: ${page.translatedUnitCount}/${total} | 已校对: ${page.provedUnitCount}/${total}`}
                >
                  <div className="relative h-2 overflow-hidden rounded-sm border border-gray-300 bg-gray-200">
                    {/* 翻译进度 - 淡橙色 */}
                    <div
                      className="absolute top-0 left-0 h-full bg-orange-300 transition-all"
                      style={{ width: `${translatedPercent}%`, zIndex: 1 }}
                    />
                    {/* 校对进度 - 绿色 */}
                    <div
                      className="absolute top-0 left-0 h-full bg-green-500 transition-all"
                      style={{ width: `${provedPercent}%`, zIndex: 2 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
