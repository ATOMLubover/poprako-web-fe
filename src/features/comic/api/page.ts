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

  // 先转换再按 index 升序排序，创建副本以防修改原数组
  return reply.map(pageFromRaw).sort((a, b) => a.index - b.index);
};

/**
 * 获取指定漫画的封面信息
 */
export const getComicCover = async (
  comicId: string,
): Promise<ComicPageInfo> => {
  const reply: RawComicPageInfo = await httpClient.get(
    `/comics/${comicId}/cover`,
  );

  return pageFromRaw(reply);
};

// 批量创建页面的请求参数
type CreatePageReq = {
  comic_id: string;
  index: number;
  image_ext: string;
};

// 批量创建页面的响应（含预签名 URL）
type CreatePageRes = {
  id: string;
  oss_url: string; // 预签名的 PUT URL
};

/**
 * 批量创建页面并获取预签名上传 URL
 * @param comicId 漫画 ID
 * @param pages 页面信息数组 { index, imageExt }
 * @returns 创建结果数组 { id, ossUrl }
 */
export const createComicPages = async (
  comicId: string,
  pages: { index: number; imageExt: string }[],
): Promise<{ id: string; ossUrl: string }[]> => {
  const body: CreatePageReq[] = pages.map((p) => ({
    comic_id: comicId,
    index: p.index,
    image_ext: p.imageExt,
  }));

  const reply: CreatePageRes[] = await httpClient.post("/pages", body);

  return reply.map((r) => ({ id: r.id, ossUrl: r.oss_url }));
};

/**
 * 更新页面上传状态
 * @param pageId 页面 ID
 * @param uploaded 是否已上传
 */
export const updatePageUploaded = async (
  pageId: string,
  uploaded: boolean,
  imageExt?: string,
): Promise<void> => {
  // 当后端要求同时传 `uploaded` 与 `image_ext` 时，按需构造请求体
  const body: Record<string, unknown> = { uploaded };
  if (imageExt) {
    body.image_ext = imageExt;
  }

  await httpClient.patch(`/pages/${pageId}`, body);
};

/**
 * 删除页面
 * @param pageId 页面 ID
 */
export const deleteComicPage = async (pageId: string): Promise<void> => {
  await httpClient.delete(`/pages/${pageId}`);
};

// 重新创建页面的请求参数
type RecreatePageReq = {
  id: string;
  image_ext: string;
};

// 重新创建页面的响应
type RecreatePageRes = {
  id: string;
  oss_url: string;
};

/**
 * 重新创建页面（获取新的上传链接）
 * @param pageId 页面 ID
 * @param imageExt 图片扩展名
 * @returns 创建结果 { id, ossUrl }
 */
export const recreateComicPage = async (
  pageId: string,
  imageExt: string,
): Promise<{ id: string; ossUrl: string }> => {
  const body: RecreatePageReq = {
    id: pageId,
    image_ext: imageExt,
  };

  const reply: RecreatePageRes = await httpClient.post("/pages/recreate", body);

  return { id: reply.id, ossUrl: reply.oss_url };
};
