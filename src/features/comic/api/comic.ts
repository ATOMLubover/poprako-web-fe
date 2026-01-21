import type { ComicBrief, ComicInfo, GetComicsOpt } from "../types/comic";

export const fetchComicInfo = async (comicId: string) => {
  // FIXME
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    id: comicId,

    worksetId: "workset_001",
    worksetIndex: 1,
    index: 1,

    creatorId: "creator_001",
    creatorNickname: "CreatorNick",

    translatingStartedAt: 1622505600,
    translatingCompletedAt: 1622592000,
    proofreadingStartedAt: 1622678400,
    proofreadingCompletedAt: 1622764800,
    typesettingStartedAt: 1622851200,
    typesettingCompletedAt: 1622937600,
    reviewingCompletedAt: 1623024000,
    uploadingCompletedAt: 1623110400,

    createdAt: 1622505600,
    updatedAt: 1623110400,
  } as unknown as ComicInfo;
};

export const fetchComicBriefList = async (_opt: GetComicsOpt) => {
  // FIXME
  await new Promise((resolve) => setTimeout(resolve, 1000));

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

    // Generate random timestamps within a reasonable range
    const createdAt =
      baseTime + Math.floor(Math.random() * (365 * 24 * 3600 * 3)); // Random within 3 years

    // Randomly decide if stages are present
    const translatingStartedAt = Math.random() > 0.2 ? createdAt : undefined;
    const translatingCompletedAt =
      translatingStartedAt && Math.random() > 0.3
        ? translatingStartedAt + Math.floor(Math.random() * 86400 * 7)
        : undefined;
    const proofreadingStartedAt =
      translatingCompletedAt || (Math.random() > 0.4 ? createdAt : undefined);
    const proofreadingCompletedAt =
      proofreadingStartedAt && Math.random() > 0.3
        ? proofreadingStartedAt + Math.floor(Math.random() * 86400 * 5)
        : undefined;
    const typesettingStartedAt =
      proofreadingCompletedAt || (Math.random() > 0.4 ? createdAt : undefined);
    const typesettingCompletedAt =
      typesettingStartedAt && Math.random() > 0.3
        ? typesettingStartedAt + Math.floor(Math.random() * 86400 * 3)
        : undefined;
    const reviewingCompletedAt =
      typesettingCompletedAt && Math.random() > 0.2
        ? typesettingCompletedAt + Math.floor(Math.random() * 86400 * 2)
        : undefined;
    const uploadingCompletedAt =
      reviewingCompletedAt && Math.random() > 0.1
        ? reviewingCompletedAt + Math.floor(Math.random() * 86400 * 1)
        : undefined;

    const updatedAt =
      uploadingCompletedAt ||
      reviewingCompletedAt ||
      typesettingCompletedAt ||
      proofreadingCompletedAt ||
      translatingCompletedAt ||
      createdAt;

    mockComics.push({
      id: `comic_${String(i + 1).padStart(3, "0")}`,
      worksetId,
      worksetIndex,
      index,
      author,
      title,
      translatingStartedAt,
      translatingCompletedAt,
      proofreadingStartedAt,
      proofreadingCompletedAt,
      typesettingStartedAt,
      typesettingCompletedAt,
      reviewingCompletedAt,
      uploadingCompletedAt,
      createdAt,
      updatedAt,
    });
  }

  return mockComics;
};
