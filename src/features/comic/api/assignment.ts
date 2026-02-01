import httpClient from "@/utils/httpClient";
import type { ComicAsgnInfo } from "../types/comic";

// 后端返回的原始任务分配数据格式
type RawComicAsgnInfo = {
  id: string;
  comic_id: string;
  user_id: string;
  user_nickname: string;
  assigned_translator_at?: number;
  assigned_proofreader_at?: number;
  assigned_typesetter_at?: number;
  assigned_redrawer_at?: number;
  assigned_reviewer_at?: number;
  created_at: number;
  updated_at: number;
};

// 将后端原始数据转换为前端类型
const asgnFromRaw = (raw: RawComicAsgnInfo): ComicAsgnInfo => ({
  id: raw.id,
  comicId: raw.comic_id,
  assigneeId: raw.user_id,
  assigneeNickname: raw.user_nickname,
  isTranslator: raw.assigned_translator_at !== undefined,
  isProofreader: raw.assigned_proofreader_at !== undefined,
  isTypesetter: raw.assigned_typesetter_at !== undefined,
  isRedrawer: raw.assigned_redrawer_at !== undefined,
  isReviewer: raw.assigned_reviewer_at !== undefined,
  createdAt: new Date(raw.created_at * 1000),
  updatedAt: new Date(raw.updated_at * 1000),
});

/**
 * 获取指定漫画的所有任务分配列表
 * @param comicId 漫画 ID
 * @param limit 最大返回数量，默认 10000（模拟获取全部）
 * @returns 任务分配信息数组
 */
export const getComicAssignments = async (
  comicId: string,
  limit: number = 10000,
): Promise<ComicAsgnInfo[]> => {
  const reply: RawComicAsgnInfo[] = await httpClient.get(
    `/comics/${comicId}/assignments`,
    {
      params: {
        offset: 0,
        limit,
      },
    },
  );

  return reply.map(asgnFromRaw);
};

/**
 * 创建任务分配（加入项目）
 * @param comicId 漫画 ID
 * @param assigneeId 被分配用户 ID
 * @param roles 角色配置
 * @returns 创建的分配 ID
 */
export const createAssignment = async (
  comicId: string,
  assigneeId: string,
  roles: {
    isTranslator?: boolean;
    isProofreader?: boolean;
    isTypesetter?: boolean;
    isRedrawer?: boolean;
    isReviewer?: boolean;
  },
): Promise<string> => {
  const reply: { id: string } = await httpClient.post("/assignments", {
    comic_id: comicId,
    assignee_id: assigneeId,
    is_translator: roles.isTranslator,
    is_proofreader: roles.isProofreader,
    is_typesetter: roles.isTypesetter,
    is_redrawer: roles.isRedrawer,
    is_reviewer: roles.isReviewer,
  });

  return reply.id;
};

/**
 * 删除任务分配（退出项目）
 * @param assignmentId 分配 ID
 */
export const deleteAssignment = async (assignmentId: string): Promise<void> => {
  await httpClient.delete(`/assignments/${assignmentId}`);
};

/**
 * 更新任务分配
 * @param assignmentId 分配 ID
 * @param roles 角色配置
 */
export const updateAssignment = async (
  assignmentId: string,
  roles: {
    isTranslator?: boolean;
    isProofreader?: boolean;
    isTypesetter?: boolean;
    isRedrawer?: boolean;
    isReviewer?: boolean;
  },
): Promise<void> => {
  await httpClient.patch(`/assignments/${assignmentId}`, {
    is_translator: roles.isTranslator,
    is_proofreader: roles.isProofreader,
    is_typesetter: roles.isTypesetter,
    is_redrawer: roles.isRedrawer,
    is_reviewer: roles.isReviewer,
  });
};
