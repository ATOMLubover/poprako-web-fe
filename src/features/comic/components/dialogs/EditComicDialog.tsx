import { useState, useEffect } from "react";
import { useRevalidator } from "react-router-dom";
import cn from "classnames";
import { User, Book, Search } from "lucide-react";

import NatureModal from "@/components/common/NatureModal";
import NatureButton from "@/components/common/NatureButton";
import IconInputRow from "@/components/common/IconInputRow";
import { useToast } from "@/components/common/NotificationToast";

import { updateComic } from "../../api/comic";
import {
  getComicAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from "../../api/assignment";
import { fetchUsers } from "@/features/user/api/user";
import type { ComicInfo, ComicAsgnInfo } from "../../types/comic";
import type { UserInfo, RoleKey } from "@/types/user";
import { ROLES } from "@/types/user";

type DialogUser = {
  id: string;
  nickname: string;
  assignmentId?: string;
} & Partial<UserInfo>;

type EditComicDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  comic: ComicInfo;
};

/**
 * 编辑漫画信息对话框
 * 允许修改作者、标题和人员分配
 */
export default function EditComicDialog({
  isOpen,
  onClose,
  comic,
}: EditComicDialogProps) {
  const revalidator = useRevalidator();
  const { showToast } = useToast();

  // 基础信息
  const [author, setAuthor] = useState(comic.author);
  const [title, setTitle] = useState(comic.title);

  // 分配相关状态
  const [assignments, setAssignments] = useState<Record<RoleKey, DialogUser[]>>(
    {
      isTranslator: [],
      isProofreader: [],
      isTypesetter: [],
      isRedrawer: [],
      isReviewer: [],
    },
  );
  // 原始数据，用于 Diff
  const [originalAssignments, setOriginalAssignments] = useState<
    ComicAsgnInfo[]
  >([]);

  const [initialLoading, setInitialLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 搜索相关
  const [activeRole, setActiveRole] = useState<RoleKey | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<UserInfo[]>([]);

  // 如果 comic 变化，重置基础信息和加载分配
  useEffect(() => {
    if (isOpen) {
      setAuthor(comic.author);
      setTitle(comic.title);
      loadAssignments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, comic]);

  const loadAssignments = async () => {
    setInitialLoading(true);
    try {
      const asgns = await getComicAssignments(comic.id);
      setOriginalAssignments(asgns);

      // 转换为 UI 状态
      const newAsgns: Record<RoleKey, DialogUser[]> = {
        isTranslator: [],
        isProofreader: [],
        isTypesetter: [],
        isRedrawer: [],
        isReviewer: [],
      };

      asgns.forEach((a) => {
        const user: DialogUser = {
          id: a.assigneeId,
          nickname: a.assigneeNickname,
          assignmentId: a.id,
        };
        // 将用户添加到对应的角色数组中
        if (a.isTranslator) newAsgns.isTranslator.push(user);
        if (a.isProofreader) newAsgns.isProofreader.push(user);
        if (a.isTypesetter) newAsgns.isTypesetter.push(user);
        if (a.isRedrawer) newAsgns.isRedrawer.push(user);
        if (a.isReviewer) newAsgns.isReviewer.push(user);
      });

      setAssignments(newAsgns);
    } catch (e) {
      console.error(e);
      showToast("error", "加载任务分配失败");
    } finally {
      setInitialLoading(false);
    }
  };

  // 用户搜索防抖
  useEffect(() => {
    const trimmed = userSearch.trim();
    const timer = setTimeout(() => {
      if (!trimmed) {
        setUserResults([]);
        return;
      }
      fetchUsers({ nickname: trimmed, offset: 0, limit: 5 })
        .then(setUserResults)
        .catch(console.error);
    }, 400);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const checkRoleAuth = (user: DialogUser, roleKey: RoleKey) => {
    // 如果已有 assignmentId，说明是原有的（或已保存过的），视为拥有权限
    if (user.assignmentId) return true;
    // 否则检查 permission 字段
    const roleDef = ROLES.find((r) => r.key === roleKey)!;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dateVal = (user as any)[roleDef.field];
    return !!dateVal;
  };

  const addUserToActiveRole = (user: UserInfo) => {
    if (!activeRole) {
      showToast("info", "请先选择一个职位");
      return;
    }
    // 检查权限
    if (!checkRoleAuth(user, activeRole)) {
      showToast(
        "error",
        `该用户没有${ROLES.find((r) => r.key === activeRole)?.label}权限`,
      );
      return;
    }
    // 检查是否已在当前分组
    if (assignments[activeRole].some((u) => u.id === user.id)) {
      showToast("info", "该用户已在当前组中");
      return;
    }

    // 添加用户
    // 如果用户已经在其他分组存在，应该复用其对象（主要是为了 assignmentId）
    const existingAsgn = originalAssignments.find(
      (a) => a.assigneeId === user.id,
    );

    const dialogUser: DialogUser = {
      ...user,
      assignmentId: existingAsgn?.id, // 如果原本就有，复用 assignmentId
    };

    setAssignments((prev) => ({
      ...prev,
      [activeRole]: [...prev[activeRole], dialogUser],
    }));
    setUserSearch("");
    setUserResults([]);
  };

  const removeUserFromRole = (userId: string, roleKey: RoleKey) => {
    setAssignments((prev) => ({
      ...prev,
      [roleKey]: prev[roleKey].filter((u) => u.id !== userId),
    }));
  };

  const handleSave = async () => {
    if (!author.trim() || !title.trim()) {
      showToast("info", "请填写作者和标题");
      return;
    }

    setSaving(true);
    try {
      // 1. 更新基本信息
      if (author !== comic.author || title !== comic.title) {
        await updateComic(comic.id, { author, title });
      }

      // 2. Diff Assignments
      // 收集所有涉及的 UserID
      const allUserIds = new Set<string>();
      originalAssignments.forEach((a) => allUserIds.add(a.assigneeId));
      Object.values(assignments).forEach((list) =>
        list.forEach((u) => allUserIds.add(u.id)),
      );

      const promises: Promise<void | string>[] = [];

      for (const uid of allUserIds) {
        // 计算目标状态 Roles
        const targetRoles = {
          isTranslator: assignments.isTranslator.some((u) => u.id === uid),
          isProofreader: assignments.isProofreader.some((u) => u.id === uid),
          isTypesetter: assignments.isTypesetter.some((u) => u.id === uid),
          isRedrawer: assignments.isRedrawer.some((u) => u.id === uid),
          isReviewer: assignments.isReviewer.some((u) => u.id === uid),
        };
        const hasAnyRole = Object.values(targetRoles).some(Boolean);

        // 查找原始状态
        const originalAsgn = originalAssignments.find(
          (a) => a.assigneeId === uid,
        );

        if (originalAsgn) {
          // 原本存在
          if (!hasAnyRole) {
            // 现在无任何角色 -> 删除
            promises.push(deleteAssignment(originalAsgn.id));
          } else {
            // 现在的角色与原本是否一致？
            const isChanged =
              targetRoles.isTranslator !== originalAsgn.isTranslator ||
              targetRoles.isProofreader !== originalAsgn.isProofreader ||
              targetRoles.isTypesetter !== originalAsgn.isTypesetter ||
              targetRoles.isRedrawer !== originalAsgn.isRedrawer ||
              targetRoles.isReviewer !== originalAsgn.isReviewer;

            if (isChanged) {
              promises.push(updateAssignment(originalAsgn.id, targetRoles));
            }
          }
        } else {
          // 原本不存在 -> 新建
          if (hasAnyRole) {
            promises.push(createAssignment(comic.id, uid, targetRoles));
          }
        }
      }

      await Promise.all(promises);

      showToast("success", "保存成功");
      revalidator.revalidate();
      onClose();
    } catch (e) {
      console.error(e);
      showToast("error", "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    // 重置状态
    setAuthor(comic.author);
    setTitle(comic.title);
    setUserSearch("");
    setUserResults([]);
    setActiveRole(null);
    onClose();
  };

  const userResultRowBase = cn(
    "flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm",
    "transition-colors duration-200",
  );

  const roleBoxBase = cn(
    "group flex cursor-pointer items-center rounded-md border px-3 py-2 text-sm",
    "transition-all duration-200",
  );

  return (
    <NatureModal
      isOpen={isOpen}
      onClose={handleClose}
      title="编辑漫画信息"
      className="md:min-w-[520px]"
    >
      <div className="flex flex-col gap-6">
        {/* 基本信息 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Book className="h-4 w-4" />
            <span>基础信息</span>
          </div>
          <div className="space-y-3 pl-1">
            <IconInputRow
              icon={<User className="h-4 w-4" />}
              placeholder="作者名"
              value={author}
              onChange={setAuthor}
            />
            <IconInputRow
              icon={<Book className="h-4 w-4" />}
              placeholder="漫画标题"
              value={title}
              onChange={setTitle}
            />
          </div>
        </section>

        {/* 人员分配 */}
        <section className="flex flex-col space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <User className="h-4 w-4" />
            <span>人员分配</span>
          </div>

          {initialLoading ? (
            <div className="py-4 text-center text-sm text-gray-500">
              加载中...
            </div>
          ) : (
            <div className="space-y-4 pl-1">
              {/* 搜索添加 */}
              <div className="relative">
                <IconInputRow
                  icon={<Search className="h-4 w-4" />}
                  placeholder="搜索成员并添加到选中分组..."
                  value={userSearch}
                  onChange={setUserSearch}
                />
                {userResults.length > 0 && (
                  <div className="absolute top-full right-0 left-0 z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                    {userResults.map((u) => (
                      <div
                        key={u.id}
                        onClick={() => addUserToActiveRole(u)}
                        className={cn(userResultRowBase, "hover:bg-gray-100")}
                      >
                        <span className="flex-1 truncate">{u.nickname}</span>
                        <div className="flex shrink-0 gap-1">
                          {ROLES.map((r) =>
                            checkRoleAuth(u, r.key) ? (
                              <span
                                key={r.key}
                                className="rounded bg-slate-100 px-1 py-0.5 text-[10px] text-slate-500"
                              >
                                {r.label}
                              </span>
                            ) : null,
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 分组列表 */}
              <div className="flex flex-col gap-2">
                {ROLES.map((role) => {
                  const isActive = activeRole === role.key;
                  const users = assignments[role.key];
                  return (
                    <div
                      key={role.key}
                      onClick={() => setActiveRole(role.key)}
                      className={cn(
                        roleBoxBase,
                        isActive
                          ? "border-emerald-100 bg-green-50/30 ring-1 ring-green-200"
                          : "border-gray-200 bg-white hover:border-gray-300",
                      )}
                    >
                      <span
                        className={cn(
                          "flex-1 truncate",
                          isActive
                            ? "font-medium text-green-700"
                            : "text-gray-600",
                          users.length === 0 && "text-gray-400",
                        )}
                      >
                        {users.length === 0 ? (
                          role.label
                        ) : (
                          <>
                            {role.label}:{" "}
                            {users.map((u, idx) => (
                              <span key={u.id}>
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeUserFromRole(u.id, role.key);
                                  }}
                                  className="cursor-pointer transition-colors hover:text-red-500 hover:underline"
                                >
                                  {u.nickname}
                                </span>
                                {idx < users.length - 1 && ", "}
                              </span>
                            ))}
                          </>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <NatureButton variant="cloud" onClick={handleClose} disabled={saving}>
            取消
          </NatureButton>
          <NatureButton onClick={handleSave} disabled={saving}>
            {saving ? "保存中..." : "保存"}
          </NatureButton>
        </div>
      </div>
    </NatureModal>
  );
}
