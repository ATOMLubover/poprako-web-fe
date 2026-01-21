import { toDate } from "@/utils/date";
import type { RawUserInfo } from "../api-raw/user";
import type { UserInfo } from "../user";

export const userInfoFromRaw = (raw: RawUserInfo) => {
  return {
    id: raw.id,
    qq: raw.qq,
    nickname: raw.nickname,
    isAdmin: raw.is_admin,

    assignedTranslatorAt: toDate(raw.assigned_translator_at),
    assignedProofreaderAt: toDate(raw.assigned_proofreader_at),
    assignedTypesetterAt: toDate(raw.assigned_typesetter_at),
    assignedRedrawerAt: toDate(raw.assigned_redrawer_at),
    assignedReviewerAt: toDate(raw.assigned_reviewer_at),
    assignedUploaderAt: toDate(raw.assigned_uploader_at),

    lastAssignedAt: toDate(raw.last_assigned_at),

    createdAt: toDate(raw.created_at),
    updatedAt: toDate(raw.updated_at),
  } as UserInfo;
};
