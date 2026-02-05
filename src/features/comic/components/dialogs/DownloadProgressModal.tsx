import NatureModal from "@/components/common/NatureModal";
import NatureButton from "@/components/common/NatureButton";
import type { DownloadProgress } from "../../utils/downloader";
import cn from "classnames";

type DownloadProgressModalProps = {
  isOpen: boolean;
  progress: DownloadProgress | null;
  onCancel: () => void;
  onClose: () => void;
};

/**
 * 下载进度显示 Modal
 * 展示下载状态、进度条和取消按钮
 */
export default function DownloadProgressModal({
  isOpen,
  progress,
  onCancel,
  onClose,
}: DownloadProgressModalProps) {
  // 根据下载状态计算是否可以关闭
  const canClose =
    progress?.status === "completed" || progress?.status === "error";

  // 获取状态对应的颜色样式
  const getStatusColor = () => {
    if (!progress) return "bg-gray-400";

    switch (progress.status) {
      case "completed":
        return "bg-emerald-500";
      case "error":
        return "bg-rose-500";
      case "downloading_images":
        return "bg-blue-500";
      default:
        return "bg-amber-500";
    }
  };

  return (
    <NatureModal
      isOpen={isOpen}
      onClose={canClose ? onClose : () => {}}
      title="下载漫画数据"
      className="max-w-md"
    >
      <div className="flex flex-col gap-4">
        {/* 状态信息 */}
        <div className="text-center">
          <p className="text-lg font-medium text-gray-800">
            {progress?.message || "准备中..."}
          </p>
          {progress?.current !== undefined && progress?.total !== undefined && (
            <p className="mt-1 text-sm text-gray-500">
              {progress.current} / {progress.total}
            </p>
          )}
        </div>

        {/* 进度条 */}
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={cn(
              "h-full transition-all duration-300",
              getStatusColor(),
            )}
            style={{ width: `${progress?.percent || 0}%` }}
          />
        </div>

        {/* 进度百分比 */}
        <div className="text-center text-sm font-medium text-gray-600">
          {Math.floor(progress?.percent || 0)}%
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-center gap-3">
          {!canClose && (
            <NatureButton onClick={onCancel} variant="rose" minWidth={0}>
              取消下载
            </NatureButton>
          )}

          {canClose && progress?.status === "completed" && (
            <NatureButton onClick={onClose} variant="mist" minWidth={0}>
              关闭
            </NatureButton>
          )}

          {canClose && progress?.status === "error" && (
            <NatureButton onClick={onClose} variant="rose" minWidth={0}>
              关闭
            </NatureButton>
          )}
        </div>
      </div>
    </NatureModal>
  );
}
