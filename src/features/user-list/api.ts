import httpClient from "@/utils/httpClient";
import type { FilterOpt } from "./types";
import type { UserInfo } from "@/types/user";

export const fetchUsers = async (opt: FilterOpt) => {
  type QueryParams = {
    nn?: string;
    qq?: string;
    ia?: boolean;
    itsl?: boolean;
    ipr?: boolean;
    itst?: boolean;
    ird?: boolean;
    irv?: boolean;
    iul?: boolean;
    offset: number;
    limit: number;
  };

  type RawUserInfo = {
    id: string;
    qq: string;
    nickname: string;
    is_admin: boolean;

    assigned_translator_at?: string;
    assigned_proofreader_at?: string;
    assigned_typesetter_at?: string;
    assigned_redrawer_at?: string;
    assigned_reviewer_at?: string;
    assigned_uploader_at?: string;

    created_at: string;
    updated_at: string;
  };

  const params: QueryParams = {
    offset: opt.offset,
    limit: opt.limit,

    nn: opt.nickname,
    qq: opt.qq,
    ia: opt.isAdmin,
    itsl: opt.isTranslator,
    ipr: opt.isProofreader,
    itst: opt.isTypesetter,
    ird: opt.isRedrawer,
    irv: opt.isReviewer,
    iul: opt.isUploader,
  };

  const reply: RawUserInfo[] = await httpClient.get("/users", {
    method: "GET",
    params,
  });

  return reply.map((userInfo) => ({
    id: userInfo.id,
    qq: userInfo.qq,
    nickname: userInfo.nickname,
    isAdmin: userInfo.is_admin,
    assignedTranslatorAt: userInfo.assigned_translator_at
      ? new Date(userInfo.assigned_translator_at)
      : undefined,
    assignedProofreaderAt: userInfo.assigned_proofreader_at
      ? new Date(userInfo.assigned_proofreader_at)
      : undefined,
    assignedTypesetterAt: userInfo.assigned_typesetter_at
      ? new Date(userInfo.assigned_typesetter_at)
      : undefined,
    assignedRedrawerAt: userInfo.assigned_redrawer_at
      ? new Date(userInfo.assigned_redrawer_at)
      : undefined,
    assignedReviewerAt: userInfo.assigned_reviewer_at
      ? new Date(userInfo.assigned_reviewer_at)
      : undefined,
    assignedUploaderAt: userInfo.assigned_uploader_at
      ? new Date(userInfo.assigned_uploader_at)
      : undefined,
    createdAt: new Date(userInfo.created_at),
    updatedAt: new Date(userInfo.updated_at),
  })) as UserInfo[];
};
