import type { ComicBrief } from "../types/comic";

export const getTranslationStatus = (brief: ComicBrief) => {
  if (brief.translatingCompletedAt !== undefined) {
    return "completed";
  }

  if (brief.translatingStartedAt !== undefined) {
    return "in_progress";
  }

  return "not_started";
};

export const getProofreadingStatus = (brief: ComicBrief) => {
  if (brief.proofreadingCompletedAt !== undefined) {
    return "completed";
  }

  if (brief.proofreadingStartedAt !== undefined) {
    return "in_progress";
  }

  return "not_started";
};

export const getTypesettingStatus = (brief: ComicBrief) => {
  if (brief.typesettingCompletedAt !== undefined) {
    return "completed";
  }

  if (brief.typesettingStartedAt !== undefined) {
    return "in_progress";
  }

  return "not_started";
};

export const getReviewingStatus = (brief: ComicBrief) => {
  if (brief.reviewingCompletedAt !== undefined) {
    return "completed";
  }

  if (brief.typesettingCompletedAt !== undefined) {
    return "in_progress";
  }

  return "not_started";
};

export const getUploadingStatus = (brief: ComicBrief) => {
  if (brief.uploadingCompletedAt !== undefined) {
    return "completed";
  }

  if (brief.reviewingCompletedAt !== undefined) {
    return "in_progress";
  }

  return "not_started";
};
