import type { RawUserInfo } from "../api-raw/user";
import type { UserInfo } from "../user";

export const userInfoFromRaw = (raw: RawUserInfo) => {
  const toDate = (v?: number | string | null) => {
    if (v == null || v === "") {
      return undefined;
    }

    const n = typeof v === "string" ? Number(v) : v;

    if (Number.isNaN(n)) {
      return undefined;
    }

    // Backend timestamps are Unix seconds — convert to milliseconds
    return new Date(n * 1000);
  };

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
