export type FilterOpt = {
  nickname?: string;
  qq?: string;
  isAdmin?: boolean;
  isTranslator?: boolean;
  isProofreader?: boolean;
  isTypesetter?: boolean;
  isRedrawer?: boolean;
  isReviewer?: boolean;
  isUploader?: boolean;
  offset: number;
  limit: number;
};

export const isFilterOptDefault = (opt: FilterOpt) => {
  if (
    opt.nickname ||
    opt.qq ||
    opt.isAdmin ||
    opt.isTranslator ||
    opt.isProofreader ||
    opt.isTypesetter ||
    opt.isRedrawer ||
    opt.isReviewer ||
    opt.isUploader
  ) {
    return false;
  }

  return true;
};
