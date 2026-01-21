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
