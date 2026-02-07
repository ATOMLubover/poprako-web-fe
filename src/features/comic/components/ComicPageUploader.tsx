import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import cn from "classnames";
import {
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Loader2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { useConfirm } from "@/components/common/ConfirmDialog";
import { WorkerQueue } from "@/utils/workerQueue";
import { retryFixed } from "@/utils/retry";
import {
  getComicPages,
  createComicPages,
  updatePageUploaded,
  deleteComicPage,
} from "../api/page";

// 上传项状态
type UploadStatus = "pending" | "uploading" | "success" | "error";

// 上传项（本地新增 or 已存在）
type UploadItem = {
  id: string; // 后端页面 ID（已存在）或临时 ID（新增）
  index: number;
  status: UploadStatus;
  file?: File; // 本地文件（新增时有）
  previewUrl?: string; // 本地预览 URL 或远端 URL
  ossUrl?: string; // 预签名上传 URL
  imageExt?: string; // 图片扩展名（例如 jpg/png），上传完成时需上报给后端
  errorMsg?: string;
  isDeleting?: boolean; // 正在删除中
};

// 获取文件扩展名
const getFileExt = (filename: string): string => {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "jpg";
};

export default function ComicPageUploader() {
  const { comicId } = useParams<{ comicId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [items, setItems] = useState<UploadItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const queueRef = useRef(new WorkerQueue(8));
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 保存所有创建的本地预览 URL，组件卸载时统一释放，避免在 items 更新时过早 revoke
  const createdUrlsRef = useRef<Set<string>>(new Set());

  // 加载已有页面
  useEffect(() => {
    if (!comicId) return;

    const load = async () => {
      try {
        const pages = await getComicPages(comicId);
        const existing: UploadItem[] = pages.map((p) => ({
          id: p.id,
          index: p.index,
          status: p.uploaded ? "success" : "pending",
          previewUrl: p.ossUrl,
        }));
        setItems(existing.sort((a, b) => a.index - b.index));
      } catch {
        showToast("error", "加载页面列表失败");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [comicId, showToast]);

  // 清理预览 URL（仅在组件卸载时释放）
  useEffect(() => {
    const urlsToClean = createdUrlsRef.current;
    return () => {
      urlsToClean.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // 忽略 revoke 错误
        }
      });
    };
  }, []);

  // 执行单个文件上传
  const startUpload = useCallback(
    (pageId: string, ossUrl: string, file: File) => {
      setItems((prev) =>
        prev.map((i) => (i.id === pageId ? { ...i, status: "uploading" } : i)),
      );

      queueRef.current.enqueue(async () => {
        try {
          // 使用原生 fetch 上传二进制，避免浏览器/axios 自动添加 Content-Type
          const arrayBuf = await file.arrayBuffer();
          const putRes = await fetch(ossUrl, {
            method: "PUT",
            // body 为 ArrayBuffer，浏览器通常不会为其添加 Content-Type
            body: arrayBuf,
            // 不设置 headers，避免破坏预签名（SignedHeaders=host 等）
          });

          if (!putRes.ok) {
            throw new Error(`OSS 上传失败: ${putRes.status}`);
          }

          // 通知后端上传完成（带重试）
          // 后端要求在设置 uploaded 时同时提供 image_ext
          const imageExt = getFileExt(file.name);
          await retryFixed(
            () => updatePageUploaded(pageId, true, imageExt),
            5,
            500,
          );

          setItems((prev) =>
            prev.map((i) =>
              i.id === pageId ? { ...i, status: "success" } : i,
            ),
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : "上传失败";
          showToast("error", `页面 ${pageId} 上传失败: ${msg}`);
          setItems((prev) =>
            prev.map((i) =>
              i.id === pageId ? { ...i, status: "error", errorMsg: msg } : i,
            ),
          );
        }
      });
    },
    [showToast],
  );

  // 处理文件选择
  const handleFiles = useCallback(
    async (files: FileList) => {
      if (!comicId) return;

      const imageFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/"),
      );

      if (imageFiles.length === 0) {
        showToast("error", "请选择图片文件");
        return;
      }

      // 按文件名自然排序，确保 index 分配与文件名顺序一致
      imageFiles.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );

      // 按文件名排序后分配顺序索引
      const existingIndices = items.map((i) => i.index);
      const maxIndex =
        existingIndices.length > 0 ? Math.max(...existingIndices) : 0;
      const fileWithIndex = imageFiles.map((file, idx) => ({
        file,
        // 从现有最大索引后顺序分配，避免与已有页冲突
        index: maxIndex + idx + 1,
        ext: getFileExt(file.name),
      }));

      // 创建临时项
      const newItems: UploadItem[] = fileWithIndex.map((f) => {
        const url = URL.createObjectURL(f.file);
        // 记录创建的 URL，稍后在卸载时统一释放
        createdUrlsRef.current.add(url);
        return {
          id: `temp-${f.index}`,
          index: f.index!,
          status: "pending" as UploadStatus,
          file: f.file,
          previewUrl: url,
          imageExt: f.ext,
        };
      });

      setItems((prev) =>
        [...prev, ...newItems].sort((a, b) => a.index - b.index),
      );

      // 向后端申请预签名 URL
      try {
        const createRes = await createComicPages(
          comicId,
          fileWithIndex.map((f) => ({ index: f.index!, imageExt: f.ext })),
        );

        // 更新项目，填入真实 ID、OSS URL，并保留 imageExt
        setItems((prev) =>
          prev.map((item) => {
            if (!item.id.startsWith("temp-")) return item;
            const idx = parseInt(item.id.replace("temp-", ""), 10);
            const res = createRes.find(
              (_, i) => fileWithIndex[i].index === idx,
            );
            if (res) {
              // 将对应的 imageExt 从请求列表写回项，后续更新需要它
              const fileInfo = fileWithIndex.find((f) => f.index === idx);
              return {
                ...item,
                id: res.id,
                ossUrl: res.ossUrl,
                imageExt: fileInfo?.ext,
              };
            }
            return item;
          }),
        );

        // 开始上传
        for (let i = 0; i < createRes.length; i++) {
          const pageId = createRes[i].id;
          const ossUrl = createRes[i].ossUrl;
          const file = fileWithIndex[i].file;
          startUpload(pageId, ossUrl, file);
        }
      } catch {
        showToast("error", "申请上传链接失败");
        // 回滚临时项
        setItems((prev) => prev.filter((i) => !i.id.startsWith("temp-")));
      }
    },
    [comicId, items, showToast, startUpload],
  );

  // 重试单个
  const handleRetry = useCallback(
    async (item: UploadItem) => {
      if (!item.file || !item.ossUrl) return;
      startUpload(item.id, item.ossUrl, item.file);
    },
    [startUpload],
  );

  // 删除页面
  const handleDelete = useCallback(
    async (item: UploadItem) => {
      // 临时项直接移除
      if (item.id.startsWith("temp-")) {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        return;
      }

      // 确认删除
      const isConfirmed = await confirm({
        title: "删除页面",
        content: `确定要删除第 ${item.index} 页吗？`,
        variant: "rose",
        confirmText: "删除",
      });

      if (!isConfirmed) return;

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isDeleting: true } : i)),
      );

      try {
        await deleteComicPage(item.id);
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        showToast("success", `第 ${item.index} 页已删除`);
      } catch {
        showToast("error", "删除失败");
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, isDeleting: false } : i)),
        );
      }
    },
    [confirm, showToast],
  );

  // 全部重试
  const handleRetryAll = useCallback(() => {
    const errorItems = items.filter(
      (i) => i.status === "error" && i.file && i.ossUrl,
    );
    for (const item of errorItems) {
      startUpload(item.id, item.ossUrl!, item.file!);
    }
  }, [items, startUpload]);

  // 拖拽事件
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles],
  );

  // 统计
  const stats = useMemo(() => {
    const total = items.length;
    const success = items.filter((i) => i.status === "success").length;
    const error = items.filter((i) => i.status === "error").length;
    const uploading = items.filter((i) => i.status === "uploading").length;
    return { total, success, error, uploading };
  }, [items]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* 主内容区 */}
      <div
        className={cn(
          "flex-1 overflow-auto p-4",
          "transition-colors duration-200",
          isDragging && "bg-blue-50",
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {items.length === 0 ? (
          // 空状态
          <div
            className={cn(
              "flex h-full flex-col items-center justify-center",
              "cursor-pointer rounded-lg border-2 border-dashed",
              "border-gray-300 text-gray-400",
              "transition-colors hover:border-gray-400 hover:text-gray-500",
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="mb-2 h-12 w-12" />
            <span className="text-sm">拖入图片或点击选择</span>
          </div>
        ) : (
          // 图片网格
          <div
            className={cn(
              "grid gap-2",
              "grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10",
            )}
          >
            {items.map((item) => (
              <PageCard
                key={item.id}
                item={item}
                onRetry={() => handleRetry(item)}
                onDelete={() => handleDelete(item)}
              />
            ))}
            {/* 添加更多按钮 */}
            <div
              className={cn(
                "flex h-36 cursor-pointer items-center justify-center",
                "rounded-md border-2 border-dashed border-gray-300",
                "text-gray-400 transition-colors",
                "hover:border-gray-400 hover:text-gray-500",
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-6 w-6" />
            </div>
          </div>
        )}
      </div>

      {/* 底部工具栏 */}
      <div className="flex justify-center py-3">
        <div
          className={cn(
            "flex w-full max-w-[66.67%] items-center justify-between gap-4",
            "rounded-lg bg-white px-4 py-2 shadow",
          )}
        >
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>{stats.total} 页</span>
            {stats.success > 0 && (
              <span className="flex items-center gap-1 text-green-600">
                <CheckCircle className="h-4 w-4" />
                {stats.success}
              </span>
            )}
            {stats.uploading > 0 && (
              <span className="flex items-center gap-1 text-blue-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                {stats.uploading}
              </span>
            )}
            {stats.error > 0 && (
              <span className="flex items-center gap-1 text-red-600">
                <AlertCircle className="h-4 w-4" />
                {stats.error}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {stats.error > 0 && (
              <NatureButton
                onClick={handleRetryAll}
                variant="mist"
                minWidth={0}
                className="flex items-center gap-1"
              >
                <RotateCcw className="h-4 w-4" />
              </NatureButton>
            )}
            <NatureButton
              onClick={() => navigate(`/comic-panel/detail/${comicId}`)}
              variant="cloud"
              minWidth={0}
              className="flex items-center gap-1"
            >
              返回详情
            </NatureButton>
          </div>
        </div>
      </div>

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />
    </div>
  );
}

// 单个页面卡片
function PageCard({
  item,
  onRetry,
  onDelete,
}: {
  item: UploadItem;
  onRetry: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={cn(
        "group relative h-36 overflow-hidden rounded-md",
        "bg-gray-100 shadow-sm transition-all",
      )}
    >
      {/* 图片 */}
      {item.previewUrl ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${item.previewUrl})` }}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImagePlus className="h-8 w-8 text-gray-400" />
        </div>
      )}

      {/* 序号标签 */}
      <div
        className={cn(
          "absolute top-1 left-1 rounded bg-black/60 px-1.5 py-0.5",
          "text-xs font-medium text-white",
        )}
      >
        {item.index}
      </div>

      {/* 删除按钮 */}
      {!item.isDeleting && item.status !== "uploading" && (
        <button
          className={cn(
            "absolute top-1 right-1 rounded bg-red-500/80 p-1",
            "opacity-0 transition-opacity hover:bg-red-600",
            "group-hover:opacity-100",
          )}
          onClick={onDelete}
        >
          <Trash2 className="h-3 w-3 text-white" />
        </button>
      )}

      {/* 状态遮罩 */}
      {(item.status === "uploading" || item.isDeleting) && (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            "bg-black/30",
          )}
        >
          <Loader2 className="h-8 w-8 animate-spin text-white" />
        </div>
      )}

      {item.status === "success" && (
        <div
          className={cn(
            "absolute right-1 bottom-1 rounded-full bg-green-500 p-0.5",
          )}
        >
          <CheckCircle className="h-4 w-4 text-white" />
        </div>
      )}

      {item.status === "error" && (
        <div
          className={cn(
            "absolute inset-0 flex cursor-pointer flex-col",
            "items-center justify-center bg-black/50",
          )}
          onClick={onRetry}
        >
          <AlertCircle className="h-8 w-8 text-red-400" />
          <RotateCcw
            className={cn(
              "mt-2 h-5 w-5 text-white opacity-0 transition-opacity",
              "group-hover:opacity-100",
            )}
          />
        </div>
      )}
    </div>
  );
}
