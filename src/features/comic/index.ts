export { default as ComicList } from "./components/ComicList";

// API 导出
export { getComic } from "./api/comic";
export { getComicPages } from "./api/page";
export { getComicAssignments } from "./api/assignment";

// 类型导出
export type { ComicInfo, ComicPageInfo, ComicAsgnInfo } from "./types/comic";
