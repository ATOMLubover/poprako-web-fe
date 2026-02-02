export { default as ComicList } from "./components/ComicList";
export { default as ComicCreator } from "./components/ComicCreator";
export { default as ComicPageUploader } from "./components/ComicPageUploader";

// API 导出
export { getComic } from "./api/comic";
export {
  getComicPages,
  createComicPages,
  updatePageUploaded,
} from "./api/page";
export { getComicAssignments } from "./api/assignment";

// 类型导出
export type { ComicInfo, ComicPageInfo, ComicAsgnInfo } from "./types/comic";
