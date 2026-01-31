import httpClient from "@/utils/httpClient";
import type { WorksetInfo } from "../types/comic";

type RawWorksetInfo = {
  id: string;
  index: number;
  name: string;
  comic_count: number;
  description?: string;
  creator_id: string;
  creator_nickname: string;
  created_at: number;
  updated_at: number;
};

/**
 * 将原始 workset 数据转换为前端使用的格式
 */
const worksetInfoFromRaw = (raw: RawWorksetInfo): WorksetInfo => ({
  id: raw.id,
  index: raw.index,
  name: raw.name,
  comicCount: raw.comic_count,
  description: raw.description,
  creatorId: raw.creator_id,
  creatorNickname: raw.creator_nickname,
  createdAt: new Date(raw.created_at * 1000),
  updatedAt: new Date(raw.updated_at * 1000),
});

/**
 * 获取 workset 列表
 * @returns Workset 列表
 */
export const fetchWorksets = async (): Promise<WorksetInfo[]> => {
  const reply: RawWorksetInfo[] = await httpClient.get("/worksets");
  return reply.map(worksetInfoFromRaw);
};

/**
 * 创建新的工作集 (Workset)
 * @param name 工作集名称
 * @param description 描述（可选）
 * @returns 新创建的工作集 ID
 */
export const createWorkset = async (
  name: string,
  description?: string,
): Promise<string> => {
  const res: { id: string } = await httpClient.post("/worksets", {
    name,
    description,
  });
  return res.id;
};
