import JSZip from "jszip";
import { saveAs } from "file-saver";
import { exportComic } from "../api/comic";
import { getAuthToken } from "@/utils/authStore";
import type { ComicPageInfo } from "../types/comic";

/**
 * 下载进度状态
 */
export type DownloadStatus =
  | "preparing" // 准备中（获取元数据）
  | "downloading_text" // 下载文本文件
  | "downloading_images" // 下载图片
  | "packing" // 打包中
  | "saving" // 保存文件
  | "completed" // 完成
  | "error"; // 错误

/**
 * 下载进度回调参数
 */
export type DownloadProgress = {
  status: DownloadStatus;
  message: string;
  percent: number; // 0-100
  current?: number; // 当前处理数量
  total?: number; // 总数
};

/**
 * 下载漫画数据包（图片 + 翻校文本）
 * @param comicId 漫画 ID
 * @param comicTitle 漫画标题（用于文件名）
 * @param pages 页面列表
 * @param signal 中断信号
 * @param onProgress 进度回调
 */
export async function downloadComicBundle(
  comicId: string,
  comicTitle: string,
  pages: ComicPageInfo[],
  signal: AbortSignal,
  onProgress: (progress: DownloadProgress) => void,
): Promise<void> {
  try {
    // 1. 准备阶段
    onProgress({
      status: "preparing",
      message: "正在获取导出信息...",
      percent: 0,
    });

    if (signal.aborted) throw new Error("下载已取消");

    // 获取导出文件的 URI
    const exportUri = await exportComic(comicId);

    // 2. 下载文本文件
    onProgress({
      status: "downloading_text",
      message: "正在下载翻校数据...",
      percent: 10,
    });

    if (signal.aborted) throw new Error("下载已取消");

    // 使用 httpClient 下载文本数据（带 auth）
    // exportUri 是相对域名根路径的，需要完整 URL
    // 优先使用后端 API 的 base URL（由 VITE_API_BASE_URL 配置），
    // 但只取其 origin 部分（scheme + host + port），并去除可能出现在
    // exportUri 前面的 API 路径前缀（例如 /api/v1），以便拼接为
    // `${origin}${exportUriWithoutApiPrefix}`。
    const apiBaseRaw =
      import.meta.env.VITE_API_BASE_URL ?? window.location.origin;
    let apiBaseOrigin: string;
    let apiBasePath = "/";
    try {
      const parsed = new URL(String(apiBaseRaw));
      apiBaseOrigin = parsed.origin;
      apiBasePath = parsed.pathname.replace(/\/$/, "") || "/";
    } catch {
      apiBaseOrigin = window.location.origin;
      apiBasePath = "/";
    }

    // 规范化 exportUri，并在其以 apiBasePath 开头时去掉该前缀
    let normalizedExportUri = exportUri.startsWith("/")
      ? exportUri
      : `/${exportUri}`;
    if (apiBasePath !== "/" && normalizedExportUri.startsWith(apiBasePath)) {
      normalizedExportUri =
        normalizedExportUri.slice(apiBasePath.length) || "/";
      if (!normalizedExportUri.startsWith("/"))
        normalizedExportUri = `/${normalizedExportUri}`;
    }

    const textFileUrl = `${apiBaseOrigin}${normalizedExportUri}`;

    // 使用 fetch 直接下载文本数据（手动携带 auth token）
    const authToken = getAuthToken();
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const textResponse = await fetch(textFileUrl, {
      method: "GET",
      headers,
      signal,
    });

    if (!textResponse.ok) {
      throw new Error(
        `下载翻校数据失败: ${textResponse.status} ${textResponse.statusText}`,
      );
    }

    const textContent = await textResponse.blob();

    // 如果文本文件大小为 0，视为导出失败，抛出错误以便上层处理并提示用户
    if (textContent.size === 0) {
      throw new Error("导出文件为空");
    }
    if (textContent.size === 0) {
      throw new Error("导出文件为空");
    }

    // 从 URI 中提取文件名（服务端对路径名进行了 PathEscape）
    // 因此需要对最后一段进行反转义后再写入 ZIP，避免文件名中仍带有 %xx 编码。
    const rawTextName = exportUri.split("/").pop() || "export.txt";
    let textFileName: string;
    try {
      textFileName = decodeURIComponent(rawTextName);
    } catch {
      // 如果解码失败，回退到原始值
      textFileName = rawTextName;
    }

    // 3. 下载图片
    onProgress({
      status: "downloading_images",
      message: "正在下载图片...",
      percent: 20,
      current: 0,
      total: pages.length,
    });

    if (signal.aborted) throw new Error("下载已取消");

    // 过滤出已上传且有 URL 的页面
    const validPages = pages.filter((p) => p.uploaded && p.ossUrl);

    // 并发下载图片（限制并发数为 5）
    const imageBlobs: { name: string; blob: Blob }[] = [];
    const concurrency = 5;

    for (let i = 0; i < validPages.length; i += concurrency) {
      if (signal.aborted) throw new Error("下载已取消");

      const batch = validPages.slice(i, i + concurrency);
      const batchPromises = batch.map(async (page) => {
        const response = await fetch(page.ossUrl!, { signal });
        if (!response.ok) {
          throw new Error(`下载图片失败: ${page.ossUrl}`);
        }
        const blob = await response.blob();

        // 从 URL 中提取文件扩展名，或默认使用 jpg
        const urlPath = new URL(page.ossUrl!).pathname;
        const ext = urlPath.split(".").pop()?.toLowerCase() || "jpg";
        // 移除零填充：直接使用页面索引（例如 page_1.jpg, page_2.jpg）
        const imageName = `page_${page.index}.${ext}`;

        return { name: imageName, blob };
      });

      const batchResults = await Promise.all(batchPromises);
      imageBlobs.push(...batchResults);

      // 更新进度
      const currentCount = Math.min(i + concurrency, validPages.length);
      const imagePercent =
        20 + Math.floor((currentCount / validPages.length) * 60);
      onProgress({
        status: "downloading_images",
        message: `正在下载图片 (${currentCount}/${validPages.length})...`,
        percent: imagePercent,
        current: currentCount,
        total: validPages.length,
      });
    }

    // 4. 打包阶段
    onProgress({
      status: "packing",
      message: "正在打包文件...",
      percent: 85,
    });

    if (signal.aborted) throw new Error("下载已取消");

    const zip = new JSZip();

    // 添加文本文件到根目录
    zip.file(textFileName, textContent);

    // 添加所有图片到根目录
    imageBlobs.forEach(({ name, blob }) => {
      zip.file(name, blob);
    });

    // 5. 生成 ZIP
    onProgress({
      status: "saving",
      message: "正在生成压缩包...",
      percent: 90,
    });

    if (signal.aborted) throw new Error("下载已取消");

    const zipBlob = await zip.generateAsync({ type: "blob" }, (metadata) => {
      // 可选：监听压缩进度
      const packPercent = 90 + Math.floor(metadata.percent / 10);
      onProgress({
        status: "saving",
        message: `正在生成压缩包 (${Math.floor(metadata.percent)}%)...`,
        percent: packPercent,
      });
    });

    // 6. 保存文件
    const fileName = `${comicTitle.replace(/[/\\?%*:|"<>]/g, "_")}.zip`;
    saveAs(zipBlob, fileName);

    onProgress({
      status: "completed",
      message: "下载完成！",
      percent: 100,
    });
  } catch (error) {
    if (signal.aborted || (error as Error).message === "下载已取消") {
      throw new Error("下载已取消");
    }
    throw error;
  }
}
