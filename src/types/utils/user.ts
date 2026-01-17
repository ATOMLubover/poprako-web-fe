import type { RawUserInfo } from "../api-raw/user";
import type { UserInfo } from "../user";

export const userInfoFromRaw = (raw: RawUserInfo) => {
  return {
    id: raw.id,
    qq: raw.qq,
    nickname: raw.nickname,
    isAdmin: raw.is_admin,

    assignedTranslatorAt: raw.assigned_translator_at
      ? new Date(raw.assigned_translator_at)
      : undefined,
    assignedProofreaderAt: raw.assigned_proofreader_at
      ? new Date(raw.assigned_proofreader_at)
      : undefined,
    assignedTypesetterAt: raw.assigned_typesetter_at
      ? new Date(raw.assigned_typesetter_at)
      : undefined,
    assignedRedrawerAt: raw.assigned_redrawer_at
      ? new Date(raw.assigned_redrawer_at)
      : undefined,
    assignedReviewerAt: raw.assigned_reviewer_at
      ? new Date(raw.assigned_reviewer_at)
      : undefined,
    assignedUploaderAt: raw.assigned_uploader_at
      ? new Date(raw.assigned_uploader_at)
      : undefined,

    createdAt: new Date(raw.created_at),
    updatedAt: new Date(raw.updated_at),
  } as UserInfo;
};
