export type ComicBrief = {
  id: string;

  worksetId: string;
  worksetIndex: number;
  index: number;

  author: string;
  title: string;

  // 以下均为时间戳，单位秒
  translatingStartedAt?: Date;
  translatingCompletedAt?: Date;
  proofreadingStartedAt?: Date;
  proofreadingCompletedAt?: Date;
  typesettingStartedAt?: Date;
  typesettingCompletedAt?: Date;
  reviewingCompletedAt?: Date;
  uploadingCompletedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
};

export type ComicInfo = {
  id: string;

  worksetId: string;
  worksetIndex: number;
  index: number;

  creatorId: string;
  creatorNickname: string;

  pageCount: number;

  author: string;
  title: string;
  // TODO: 暂时不承接 comment、description 字段
  // comment?: string;
  // description?: string;

  // 以下均为时间戳，单位秒
  translatingStartedAt?: Date;
  translatingCompletedAt?: Date;
  proofreadingStartedAt?: Date;
  proofreadingCompletedAt?: Date;
  typesettingStartedAt?: Date;
  typesettingCompletedAt?: Date;
  reviewingCompletedAt?: Date;
  uploadingCompletedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
};

export type GetComicsOpt = {
  author?: string;
  title?: string;
  worksetIndex?: string;
  index?: number;

  translatingNotStarted?: boolean;
  translatingInProgress?: boolean;
  translatingCompleted?: boolean;

  proofreadingNotStarted?: boolean;
  proofreadingInProgress?: boolean;
  proofreadingCompleted?: boolean;

  typesettingNotStarted?: boolean;
  typesettingInProgress?: boolean;
  typesettingCompleted?: boolean;

  reviewingNotStarted?: boolean;
  reviewingCompleted?: boolean;

  uploadingNotStarted?: boolean;
  uploadingCompleted?: boolean;

  offset: number;
  limit: number;
};

// 漫画页面信息
export type ComicPageInfo = {
  id: string;
  comicId: string;
  index: number;
  ossUrl: string;
  uploaded: boolean;
  inboxUnitCount: number;
  outboxUnitCount: number;
  translatedUnitCount: number;
  provedUnitCount: number;
};

// 漫画任务分配信息
export type ComicAsgnInfo = {
  id: string;
  comicId: string;
  assigneeId: string;
  assigneeNickname: string;
  isTranslator: boolean;
  isProofreader: boolean;
  isTypesetter: boolean;
  isRedrawer: boolean;
  isReviewer: boolean;
  createdAt: Date;
  updatedAt: Date;
};
