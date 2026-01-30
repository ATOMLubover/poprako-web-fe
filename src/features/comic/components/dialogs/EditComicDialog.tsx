import { useState } from "react";
import { useRevalidator } from "react-router-dom";
import cn from "classnames";
import NatureModal from "@/components/common/NatureModal";
import NatureButton from "@/components/common/NatureButton";
import IconInputRow from "@/components/common/IconInputRow";
import { User, Book } from "lucide-react";
import { useToast } from "@/components/common/NotificationToast";
import { updateComic } from "../../api/comic";
import type { ComicInfo } from "../../types/comic";

type EditComicDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  comic: ComicInfo;
};

/**
 * 编辑漫画信息对话框
 * 允许修改作者和标题
 */
export default function EditComicDialog({
  isOpen,
  onClose,
  comic,
}: EditComicDialogProps) {
  const revalidator = useRevalidator();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    author: comic.author,
    title: comic.title,
  });

  const handleSubmit = async () => {
    // 验证非空
    if (!formData.author.trim() || !formData.title.trim()) {
      throw new Error("作者和标题不能为空");
    }

    // 检查是否有修改
    const hasChanges =
      formData.author !== comic.author || formData.title !== comic.title;

    if (!hasChanges) {
      throw new Error("未检测到任何修改");
    }

    // 只发送修改过的字段
    const updates: { author?: string; title?: string } = {};
    if (formData.author !== comic.author) updates.author = formData.author;
    if (formData.title !== comic.title) updates.title = formData.title;

    await updateComic(comic.id, updates);
    showToast("success", "保存成功", 2000);
    revalidator.revalidate(); // 刷新数据
    onClose();
  };

  const handleClose = () => {
    // 重置表单
    setFormData({
      author: comic.author,
      title: comic.title,
    });
    onClose();
  };

  return (
    <NatureModal isOpen={isOpen} onClose={handleClose} title="编辑漫画信息">
      <div className="space-y-4">
        {/* 作者输入 */}

        <IconInputRow
          icon={<User size={16} aria-hidden={true} className="text-gray-400" />}
          placeholder="请输入作者名"
          value={formData.author}
          onChange={(value) => setFormData({ ...formData, author: value })}
        />

        {/* 标题输入 */}
        <IconInputRow
          icon={<Book size={16} aria-hidden={true} className="text-gray-400" />}
          placeholder="请输入标题"
          value={formData.title}
          onChange={(value) => setFormData({ ...formData, title: value })}
        />

        {/* 操作按钮 */}
        <div className={cn("flex justify-end gap-2 pt-2")}>
          <NatureButton onClick={handleClose} variant="mist" minWidth={6}>
            取消
          </NatureButton>
          <NatureButton onClick={handleSubmit} variant="cloud" minWidth={6}>
            保存修改
          </NatureButton>
        </div>
      </div>
    </NatureModal>
  );
}
