import httpClient from "@/utils/httpClient";
import type {
  ComicBrief,
  ComicInfo,
  GetComicsOpt as FilterOpt,
} from "../types/comic";
import type { RawComicBrief } from "../types/rawComic";
import { comicBriefFromRaw } from "../utils/comic";

export const fetchComicInfo = async (comicId: string) => {
  // FIXME
  await new Promise((resolve) => setTimeout(resolve, 1000));
  // 返回符合类型定义的 mock：把秒级时间戳转为 Date，并补全必需字段
  return {
    id: comicId,

    worksetId: "workset_001",
    worksetIndex: 1,
    index: 1,

    creatorId: "creator_001",
    creatorNickname: "CreatorNick",

    pageCount: Math.floor(Math.random() * 40) + 1,

    author: "Mock Author",
    title: "Mock Title",

    translatingStartedAt: new Date(1622505600 * 1000),
    translatingCompletedAt: new Date(1622592000 * 1000),
    proofreadingStartedAt: new Date(1622678400 * 1000),
    proofreadingCompletedAt: new Date(1622764800 * 1000),
    typesettingStartedAt: new Date(1622851200 * 1000),
    typesettingCompletedAt: new Date(1622937600 * 1000),
    reviewingCompletedAt: new Date(1623024000 * 1000),
    uploadingCompletedAt: new Date(1623110400 * 1000),

    createdAt: new Date(1622505600 * 1000),
    updatedAt: new Date(1623110400 * 1000),
  } as unknown as ComicInfo;
};

export const fetchComicBriefList = async (opt: FilterOpt) => {
  type QueryArgs = {
    aut?: string;
    tit?: string;
    widx?: string;
    idx?: string;
    auid?: string;
    tsl_pending?: boolean;
    tsl_wip?: boolean;
    tsl_fin?: boolean;
    pr_pending?: boolean;
    pr_wip?: boolean;
    pr_fin?: boolean;
    tst_pending?: boolean;
    tst_wip?: boolean;
    tst_fin?: boolean;
    rv_pending?: boolean;
    rv_fin?: boolean;
    ul_pending?: boolean;
    ul_fin?: boolean;
    offset: number;
    limit: number;
  };

  const Args: QueryArgs = {
    offset: opt.offset,
    limit: opt.limit,

    aut: opt.author,
    tit: opt.title,
    widx: opt.worksetIndex,
    idx: opt.index?.toString(),
    tsl_pending: opt.translatingNotStarted,
    tsl_wip: opt.translatingInProgress,
    tsl_fin: opt.translatingCompleted,
    pr_pending: opt.proofreadingNotStarted,
    pr_wip: opt.proofreadingInProgress,
    pr_fin: opt.proofreadingCompleted,
    tst_pending: opt.typesettingNotStarted,
    tst_wip: opt.typesettingInProgress,
    tst_fin: opt.typesettingCompleted,
    rv_pending: opt.reviewingNotStarted,
    rv_fin: opt.reviewingCompleted,
    ul_pending: opt.uploadingNotStarted,
    ul_fin: opt.uploadingCompleted,
  };

  const reply: RawComicBrief[] = await httpClient.get("/comics", {
    params: Args,
  });

  return reply.map(comicBriefFromRaw) as ComicBrief[];
};
