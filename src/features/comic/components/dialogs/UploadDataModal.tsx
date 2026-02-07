import { useState, useRef } from "react";
import cn from "classnames";
import { UploadCloud, FileText, X } from "lucide-react";
import NatureModal from "@/components/common/NatureModal";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { importComic } from "../../api/comic";

const ALLOWED_EXTENSIONS = [".txt"];

type UploadDataModalProps = {
  isOpen: boolean;
  onClose: () => void;
  comicId: string;
  onSuccess?: () => void;
};

export default function UploadDataModal({
  isOpen,
  onClose,
  comicId,
  onSuccess,
}: UploadDataModalProps) {
  const { showToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setFile(null);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (isUploading) return;
    resetState();
    onClose();
  };

  const validateFile = (file: File): boolean => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      showToast(
        "error",
        `不支持的文件类型，仅支持: ${ALLOWED_EXTENSIONS.join(", ")}`,
      );
      return false;
    }
    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      } else {
        // 清空选择，否则无法再次选择同名文件
        e.target.value = "";
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (isUploading) return;

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      await importComic(comicId, file);
      showToast("success", "上传成功");
      onSuccess?.();
      handleClose();
    } catch (err) {
      console.error("上传失败:", err);
      showToast(
        "error",
        err instanceof Error ? err.message : "上传失败，请重试",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <NatureModal
      isOpen={isOpen}
      onClose={handleClose}
      title="上传数据"
      className="w-[500px]"
    >
      <div className="flex flex-col gap-6 p-6">
        <div className="text-sm text-gray-500">
          请上传包含翻译/校对数据的文本文件。
          <br />
          目前支持格式：{ALLOWED_EXTENSIONS.join("、")}
        </div>

        {/* 拖放区域 */}
        <div
          className={cn(
            "relative flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors",
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-gray-50 hover:bg-gray-100",
            file && "border-emerald-500 bg-emerald-50",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={ALLOWED_EXTENSIONS.join(",")}
            onChange={handleFileSelect}
          />

          {file ? (
            <div className="flex flex-col items-center gap-2 text-emerald-600">
              <FileText className="h-10 w-10" />
              <div className="max-w-[300px] truncate text-center font-medium">
                {file.name}
              </div>
              <div className="text-xs text-gray-400">
                {(file.size / 1024).toFixed(1)} KB
              </div>
              <button
                className="absolute top-2 right-2 rounded-full p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <UploadCloud className="h-10 w-10" />
              <div className="font-medium">点击或者拖拽文件到此处</div>
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex justify-end gap-3">
          <NatureButton
            variant="cloud"
            onClick={handleClose}
            disabled={isUploading}
          >
            取消
          </NatureButton>
          <NatureButton
            variant="mist"
            onClick={handleUpload}
            disabled={!file || isUploading}
          >
            {isUploading ? "上传中..." : "开始上传"}
          </NatureButton>
        </div>
      </div>
    </NatureModal>
  );
}
