import httpClient from "@/utils/httpClient";
import type { ComicPageInfo } from "../types/comic";

// 后端返回的原始页面数据格式
type RawComicPageInfo = {
  id: string;
  comic_id: string;
  index: number;
  oss_url: string; // 当 uploaded 为 false 时，后端返回空字符串
  uploaded: boolean;
  inbox_unit_count: number;
  outbox_unit_count: number;
  translated_unit_count: number;
  proved_unit_count: number;
};

// 将后端原始数据转换为前端类型
const pageFromRaw = (raw: RawComicPageInfo): ComicPageInfo => ({
  id: raw.id,
  comicId: raw.comic_id,
  index: raw.index,
  ossUrl: raw.uploaded && raw.oss_url ? raw.oss_url : undefined, // 过滤空字符串和未上传
  uploaded: raw.uploaded,
  inboxUnitCount: raw.inbox_unit_count,
  outboxUnitCount: raw.outbox_unit_count,
  translatedUnitCount: raw.translated_unit_count,
  provedUnitCount: raw.proved_unit_count,
});

/**
 * 获取指定漫画的所有页面列表
 * @param comicId 漫画 ID
 * @returns 页面信息数组
 */
export const getComicPages = async (
  comicId: string,
): Promise<ComicPageInfo[]> => {
  const reply: RawComicPageInfo[] = await httpClient.get(
    `/comics/${comicId}/pages`,
  );

  return reply.map(pageFromRaw);
};
