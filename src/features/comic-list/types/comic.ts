export type ComicBrief = {
  id: string;

  worksetId: string;
  worksetIndex: number;
  index: number;

  author: string;
  title: string;

  // 以下均为时间戳，单位秒
  translatingStartedAt?: number;
  translatingCompletedAt?: number;
  proofreadingStartedAt?: number;
  proofreadingCompletedAt?: number;
  typesettingStartedAt?: number;
  typesettingCompletedAt?: number;
  reviewingCompletedAt?: number;
  uploadingCompletedAt?: number;

  createdAt: number;
  updatedAt: number;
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
  // TODO: 暂时不承接 comment 字段
  // comment?: string;
  description?: string;

  // 以下均为时间戳，单位秒
  translatingStartedAt?: number;
  translatingCompletedAt?: number;
  proofreadingStartedAt?: number;
  proofreadingCompletedAt?: number;
  typesettingStartedAt?: number;
  typesettingCompletedAt?: number;
  reviewingCompletedAt?: number;
  uploadingCompletedAt?: number;
};

export type GetComicsOpt = {
  author?: string;
  title?: string;
  worksetId?: string;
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
