import httpClient from "@/utils/httpClient";
import { getAuthToken } from "@/utils/authStore";
import type {
  ComicBrief,
  ComicInfo,
  GetComicsOpt as FilterOpt,
  CreateComicArgs,
} from "../types/comic";
import type { RawComicBrief, RawComicInfo } from "../types/rawComic";
import { comicBriefFromRaw, comicInfoFromRaw } from "../utils/comic";

/**
 * 获取指定漫画的详细信息
 * @param comicId 漫画 ID
 * @returns 漫画详细信息
 */
export const getComic = async (comicId: string): Promise<ComicInfo> => {
  const reply: RawComicInfo = await httpClient.get(`/comics/${comicId}`);
  return comicInfoFromRaw(reply);
};

export const importComic = async (
  comicId: string,
  file: File,
): Promise<void> => {
  const formData = new FormData();
  formData.append("translation_data", file);

  const token = getAuthToken();
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const baseURL = import.meta.env.VITE_API_BASE_URL || "";
  const response = await fetch(`${baseURL}/comics/${comicId}/import`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `上传失败: ${response.status}`);
  }
};

export const fetchComicBriefList = async (opt: FilterOpt) => {
  type QueryArgs = {
    aut?: string;
    tit?: string;
    widx?: string;
    idx?: string;
    auid?: string;
    tsl_pending?: boolean;
    tsl_wip?: boolean;
    tsl_fin?: boolean;
    pr_pending?: boolean;
    pr_wip?: boolean;
    pr_fin?: boolean;
    tst_pending?: boolean;
    tst_wip?: boolean;
    tst_fin?: boolean;
    rv_pending?: boolean;
    rv_fin?: boolean;
    ul_pending?: boolean;
    ul_fin?: boolean;
    offset: number;
    limit: number;
  };

  const Args: QueryArgs = {
    offset: opt.offset,
    limit: opt.limit,

    aut: opt.author,
    tit: opt.title,
    widx: opt.worksetIndex,
    idx: opt.index?.toString(),
    tsl_pending: opt.translatingNotStarted,
    tsl_wip: opt.translatingInProgress,
    tsl_fin: opt.translatingCompleted,
    pr_pending: opt.proofreadingNotStarted,
    pr_wip: opt.proofreadingInProgress,
    pr_fin: opt.proofreadingCompleted,
    tst_pending: opt.typesettingNotStarted,
    tst_wip: opt.typesettingInProgress,
    tst_fin: opt.typesettingCompleted,
    rv_pending: opt.reviewingNotStarted,
    rv_fin: opt.reviewingCompleted,
    ul_pending: opt.uploadingNotStarted,
    ul_fin: opt.uploadingCompleted,
  };

  const reply: RawComicBrief[] = await httpClient.get("/comics", {
    params: Args,
  });

  return reply.map(comicBriefFromRaw) as ComicBrief[];
};

/**
 * 更新漫画信息
 * @param comicId 漫画 ID
 * @param updates 要更新的字段
 */
export const updateComic = async (
  comicId: string,
  updates: {
    author?: string;
    title?: string;
    description?: string;
    comment?: string;
    translatingStarted?: boolean;
    translatingCompleted?: boolean;
    proofreadingStarted?: boolean;
    proofreadingCompleted?: boolean;
    typesettingStarted?: boolean;
    typesettingCompleted?: boolean;
    reviewingCompleted?: boolean;
    uploadingCompleted?: boolean;
  },
): Promise<void> => {
  await httpClient.patch(`/comics/${comicId}`, {
    id: comicId,
    author: updates.author,
    title: updates.title,
    description: updates.description,
    comment: updates.comment,
    translating_started: updates.translatingStarted,
    translating_completed: updates.translatingCompleted,
    proofreading_started: updates.proofreadingStarted,
    proofreading_completed: updates.proofreadingCompleted,
    typesetting_started: updates.typesettingStarted,
    typesetting_completed: updates.typesettingCompleted,
    reviewing_completed: updates.reviewingCompleted,
    uploading_completed: updates.uploadingCompleted,
  });
};

/**
 * 创建新漫画
 * @param args 创建参数
 * @returns 新创建的漫画 ID
 */
export const createComic = async (args: CreateComicArgs): Promise<string> => {
  const { worksetId, author, title, description, comment, preAsgns } = args;

  const payload = {
    workset_id: worksetId,
    author,
    title,
    description,
    comment,
    pre_asgns: preAsgns?.map((pa) => ({
      assignee_id: pa.assigneeId,
      is_translator: pa.isTranslator,
      is_proofreader: pa.isProofreader,
      is_typesetter: pa.isTypesetter,
      is_redrawer: pa.isRedrawer,
      is_reviewer: pa.isReviewer,
    })),
  };

  const res: { id: string } = await httpClient.post("/comics", payload);
  return res.id;
};

/**
 * 导出漫画翻校数据
 * @param comicId 漫画 ID
 * @returns 导出文件的相对 URI（相对于域名根路径）
 */
export const exportComic = async (comicId: string): Promise<string> => {
  const reply: { export_uri: string } = await httpClient.get(
    `/comics/${comicId}/export`,
  );
  return reply.export_uri;
};
