import { toDate } from "@/utils/date";
import type {
  RawComicBrief,
  RawComicInfo,
} from "@/features/comic/types/rawComic";
import type { ComicBrief, ComicInfo } from "@/features/comic/types/comic";

export const comicBriefFromRaw = (raw: RawComicBrief): ComicBrief => {
  return {
    id: raw.id,

    worksetId: raw.workset_id,
    worksetIndex: Number(raw.workset_index),
    index: raw.index,

    author: raw.author,
    title: raw.title,

    pageCount: raw.page_count,

    translatingStartedAt: toDate(raw.translating_started_at),
    translatingCompletedAt: toDate(raw.translating_completed_at),
    proofreadingStartedAt: toDate(raw.proofreading_started_at),
    proofreadingCompletedAt: toDate(raw.proofreading_completed_at),
    typesettingStartedAt: toDate(raw.typesetting_started_at),
    typesettingCompletedAt: toDate(raw.typesetting_completed_at),
    reviewingCompletedAt: toDate(raw.reviewing_completed_at),
    uploadingCompletedAt: toDate(raw.uploading_completed_at),

    // RawComicBrief doesn't include created_at/updated_at; leave undefined
  } as ComicBrief;
};

export const comicInfoFromRaw = (raw: RawComicInfo): ComicInfo => {
  return {
    id: raw.id,

    worksetId: raw.workset_id,
    worksetIndex: Number(raw.workset_index),
    index: raw.index,

    creatorId: raw.creator_id,
    creatorNickname: raw.creator_nickname,

    pageCount: raw.page_count,

    author: raw.author,
    title: raw.title,

    translatingStartedAt: toDate(raw.translating_started_at),
    translatingCompletedAt: toDate(raw.translating_completed_at),
    proofreadingStartedAt: toDate(raw.proofreading_started_at),
    proofreadingCompletedAt: toDate(raw.proofreading_completed_at),
    typesettingStartedAt: toDate(raw.typesetting_started_at),
    typesettingCompletedAt: toDate(raw.typesetting_completed_at),
    reviewingCompletedAt: toDate(raw.reviewing_completed_at),
    uploadingCompletedAt: toDate(raw.uploading_completed_at),

    createdAt: toDate(raw.created_at)!,
    updatedAt: toDate(raw.updated_at)!,
  } as ComicInfo;
};

export const getTranslatingStatus = (info: ComicBrief | ComicInfo) => {
  if (info.translatingCompletedAt) {
    return "completed";
  }

  if (info.translatingStartedAt) {
    return "in_progress";
  }
  return "not_started";
};

export const getProofreadingStatus = (info: ComicBrief | ComicInfo) => {
  if (info.proofreadingCompletedAt) {
    return "completed";
  }
  if (info.proofreadingStartedAt) {
    return "in_progress";
  }
  return "not_started";
};

export const getTypesettingStatus = (info: ComicBrief | ComicInfo) => {
  if (info.typesettingCompletedAt) {
    return "completed";
  }
  if (info.typesettingStartedAt) {
    return "in_progress";
  }
  return "not_started";
};

export const getReviewingStatus = (info: ComicBrief | ComicInfo) => {
  if (info.reviewingCompletedAt) {
    return "completed";
  }
  return "not_started";
};

export const getUploadingStatus = (info: ComicBrief | ComicInfo) => {
  if (info.uploadingCompletedAt) {
    return "completed";
  }
  return "not_started";
};

export const getComicLastUpdatedAt = (comic: ComicBrief | ComicInfo) => {
  // 依次比较各阶段的 completedAt，取最新的一个作为漫画的 updatedAt
  // 如果没有任何阶段时间，则回退到 `updatedAt` / `createdAt`（若存在）
  // 最后仍无可用时间则返回 null
  const candidates: Date[] = [
    comic.translatingCompletedAt,
    comic.proofreadingCompletedAt,
    comic.typesettingCompletedAt,
    comic.reviewingCompletedAt,
    comic.uploadingCompletedAt,
    // 对于 ComicInfo 可能存在的服务器时间，也一并纳入比较
    (comic as ComicInfo).updatedAt,
    (comic as ComicInfo).createdAt,
  ].filter((d): d is Date => Boolean(d));

  if (candidates.length === 0) {
    return null;
  }

  const latestMs = Math.max(...candidates.map((d) => d.getTime()));

  return new Date(latestMs);
};

export const formatComicTitle = (comic: ComicBrief | ComicInfo) => {
  return `【${comic.author}】${comic.title}`;
};
