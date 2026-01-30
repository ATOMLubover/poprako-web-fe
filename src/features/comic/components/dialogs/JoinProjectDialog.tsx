import { useState } from "react";
import { useRevalidator } from "react-router-dom";
import cn from "classnames";
import NatureModal from "@/components/common/NatureModal";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { createAssignment } from "../../api/assignment";
import type { UserInfo } from "@/types/user";

type JoinProjectDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  comicId: string;
  currentUser: UserInfo;
};

/**
 * 加入项目对话框
 * 允许用户选择自己拥有的角色加入项目
 */
export default function JoinProjectDialog({
  isOpen,
  onClose,
  comicId,
  currentUser,
}: JoinProjectDialogProps) {
  const revalidator = useRevalidator();
  const { showToast } = useToast();

  const [selectedRoles, setSelectedRoles] = useState({
    isTranslator: false,
    isProofreader: false,
    isTypesetter: false,
    isRedrawer: false,
    isReviewer: false,
  });

  // 检查用户拥有的角色
  const availableRoles = {
    translator: !!currentUser.assignedTranslatorAt,
    proofreader: !!currentUser.assignedProofreaderAt,
    typesetter: !!currentUser.assignedTypesetterAt,
    redrawer: !!currentUser.assignedRedrawerAt,
    reviewer: !!currentUser.assignedReviewerAt,
  };

  const roleLabels = {
    isTranslator: "翻译",
    isProofreader: "校对",
    isTypesetter: "嵌字",
    isRedrawer: "美工",
    isReviewer: "监修",
  };

  const handleSubmit = async () => {
    try {
      // 检查是否至少选择了一个角色
      const hasSelectedRole = Object.values(selectedRoles).some((v) => v);
      if (!hasSelectedRole) {
        throw new Error("请至少选择一个角色");
      }

      await createAssignment(comicId, currentUser.id, selectedRoles);
      showToast("success", "加入项目成功", 2000);
      revalidator.revalidate(); // 刷新数据
      onClose();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "加入项目失败",
        3000,
      );
      throw err;
    }
  };

  const handleClose = () => {
    setSelectedRoles({
      isTranslator: false,
      isProofreader: false,
      isTypesetter: false,
      isRedrawer: false,
      isReviewer: false,
    });
    onClose();
  };

  return (
    <NatureModal isOpen={isOpen} onClose={handleClose} title="加入项目">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          请选择你要以哪些身份加入此项目：
        </p>

        {/* 角色选择 */}
        <div className="space-y-2">
          {Object.entries(roleLabels).map(([key, label]) => {
            const roleKey = key.replace("is", "").toLowerCase();
            const canSelect =
              availableRoles[roleKey as keyof typeof availableRoles];

            return (
              <label
                key={key}
                className={cn(
                  "flex items-center gap-2 rounded-lg border-2 px-4 py-2 transition-colors",
                  canSelect
                    ? "cursor-pointer border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                    : "cursor-not-allowed border-gray-100 bg-gray-50 opacity-50",
                )}
              >
                <input
                  type="checkbox"
                  checked={selectedRoles[key as keyof typeof selectedRoles]}
                  onChange={(e) =>
                    setSelectedRoles({
                      ...selectedRoles,
                      [key]: e.target.checked,
                    })
                  }
                  disabled={!canSelect}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  {label}
                </span>
              </label>
            );
          })}
        </div>

        {/* 操作按钮 */}
        <div className={cn("flex justify-end gap-2 pt-2")}>
          <NatureButton onClick={handleClose} variant="mist" minWidth={6}>
            取消
          </NatureButton>
          <NatureButton onClick={handleSubmit} variant="cloud" minWidth={6}>
            确认加入
          </NatureButton>
        </div>
      </div>
    </NatureModal>
  );
}
