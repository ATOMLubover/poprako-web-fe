import { getComic, getComicAssignments, getComicPages } from "@/features/comic";
import type { ComicInfo, ComicAsgnInfo, ComicPageInfo } from "@/features/comic";
import type { LoaderFunctionArgs } from "react-router-dom";

export type ComicDetailData = {
  info: ComicInfo;
  assignments: ComicAsgnInfo[];
  pages: ComicPageInfo[];
  stats: {
    totalPages: number;
    totalUnits: number;
    translatedUnits: number;
    provedUnits: number;
  };
};

/**
 * ComicDetail 页面数据加载器
 * 并行请求漫画详情、任务分配和页面列表，并计算统计数据
 */
export const comicDetailLoader = async ({
  params,
}: LoaderFunctionArgs): Promise<ComicDetailData> => {
  const { comicId } = params;

  if (!comicId) {
    throw new Error("缺少 comicId 参数");
  }

  // 并行请求所有数据
  const [info, assignments, pages] = await Promise.all([
    getComic(comicId),
    getComicAssignments(comicId),
    getComicPages(comicId),
  ]);

  // 计算统计数据
  const stats = {
    totalPages: pages.length,
    totalUnits: pages.reduce(
      (sum, p) => sum + p.inboxUnitCount + p.outboxUnitCount,
      0,
    ),
    translatedUnits: pages.reduce((sum, p) => sum + p.translatedUnitCount, 0),
    provedUnits: pages.reduce((sum, p) => sum + p.provedUnitCount, 0),
  };

  return {
    info,
    assignments,
    pages,
    stats,
  };
};
