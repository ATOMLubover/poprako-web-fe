import type {
  ComicBrief,
  ComicInfo,
  GetComicsOpt as FilterOpt,
} from "../types/comic";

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

export const fetchComicBriefList = async (_opt: FilterOpt) => {
  // FIXME
  await new Promise((resolve) => setTimeout(resolve, 1000));
  // 引用参数以避免未使用警告
  void _opt;

  const authors = [
    "手塚治虫",
    "鳥山明",
    "尾田栄一郎",
    "岸本斉史",
    "岸辺露伴",
    "冨樫義博",
    "久保帯人",
    "荒川弘",
    "高橋留美子",
    "CLAMP",
    "非常に長い作者の名前でテストするために作った架空の名前",
  ];
  const titles = [
    // "ドラゴンボール",
    // "ONE PIECE",
    // "NARUTO",
    // "ジョジョの奇妙な冒険",
    // "HUNTER×HUNTER",
    // "BLEACH",
    // "鋼の錬金術師",
    // "犬夜叉",
    // "魔法騎士レイアース",
    "これは非常に長い漫画のタイトルで、UIのテストのために作った架空のタイトルです",
    // "進撃の巨人",
    // "東京喰種",
    // "僕のヒーローアカデミア",
    // "鬼滅の刃",
    // "SPY×FAMILY",
  ];
  const worksetIds = [
    "workset_001",
    "workset_002",
    "workset_003",
    "workset_004",
    "workset_005",
  ];

  const mockComics: ComicBrief[] = [];
  const baseTime = 1672531200; // 2023-01-01 00:00:00 UTC in seconds

  for (let i = 0; i < 20; i++) {
    const author = authors[Math.floor(Math.random() * authors.length)];
    const title = titles[Math.floor(Math.random() * titles.length)];
    const worksetId = worksetIds[Math.floor(Math.random() * worksetIds.length)];
    const worksetIndex = Math.floor(Math.random() * 10) + 1;
    const index = i + 1;

    // 先使用秒为单位的数字进行计算，最后转换为 Date
    const createdAtSec =
      baseTime + Math.floor(Math.random() * (365 * 24 * 3600 * 3)); // Random within 3 years

    const translatingStartedAtSec =
      Math.random() > 0.2 ? createdAtSec : undefined;
    const translatingCompletedAtSec =
      translatingStartedAtSec && Math.random() > 0.3
        ? translatingStartedAtSec + Math.floor(Math.random() * 86400 * 7)
        : undefined;
    const proofreadingStartedAtSec =
      translatingCompletedAtSec ||
      (Math.random() > 0.4 ? createdAtSec : undefined);
    const proofreadingCompletedAtSec =
      proofreadingStartedAtSec && Math.random() > 0.3
        ? proofreadingStartedAtSec + Math.floor(Math.random() * 86400 * 5)
        : undefined;
    const typesettingStartedAtSec =
      proofreadingCompletedAtSec ||
      (Math.random() > 0.4 ? createdAtSec : undefined);
    const typesettingCompletedAtSec =
      typesettingStartedAtSec && Math.random() > 0.3
        ? typesettingStartedAtSec + Math.floor(Math.random() * 86400 * 3)
        : undefined;
    const reviewingCompletedAtSec =
      typesettingCompletedAtSec && Math.random() > 0.2
        ? typesettingCompletedAtSec + Math.floor(Math.random() * 86400 * 2)
        : undefined;
    const uploadingCompletedAtSec =
      reviewingCompletedAtSec && Math.random() > 0.1
        ? reviewingCompletedAtSec + Math.floor(Math.random() * 86400 * 1)
        : undefined;

    const updatedAtSec =
      uploadingCompletedAtSec ||
      reviewingCompletedAtSec ||
      typesettingCompletedAtSec ||
      proofreadingCompletedAtSec ||
      translatingCompletedAtSec ||
      createdAtSec;

    mockComics.push({
      id: `comic_${String(i + 1).padStart(3, "0")}`,
      worksetId,
      worksetIndex,
      index,
      author,
      title,
      translatingStartedAt: translatingStartedAtSec
        ? new Date(translatingStartedAtSec * 1000)
        : undefined,
      translatingCompletedAt: translatingCompletedAtSec
        ? new Date(translatingCompletedAtSec * 1000)
        : undefined,
      proofreadingStartedAt: proofreadingStartedAtSec
        ? new Date(proofreadingStartedAtSec * 1000)
        : undefined,
      proofreadingCompletedAt: proofreadingCompletedAtSec
        ? new Date(proofreadingCompletedAtSec * 1000)
        : undefined,
      typesettingStartedAt: typesettingStartedAtSec
        ? new Date(typesettingStartedAtSec * 1000)
        : undefined,
      typesettingCompletedAt: typesettingCompletedAtSec
        ? new Date(typesettingCompletedAtSec * 1000)
        : undefined,
      reviewingCompletedAt: reviewingCompletedAtSec
        ? new Date(reviewingCompletedAtSec * 1000)
        : undefined,
      uploadingCompletedAt: uploadingCompletedAtSec
        ? new Date(uploadingCompletedAtSec * 1000)
        : undefined,
      createdAt: new Date(createdAtSec * 1000),
      updatedAt: new Date(updatedAtSec * 1000),
    });
  }

  return mockComics;
};
