import { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Book, User, Search, Plus, Folder, Hash } from "lucide-react";
import cn from "classnames";

import IconInputRow from "@/components/common/IconInputRow";
import NatureButton from "@/components/common/NatureButton";
import { NatureSelect } from "@/components/common/NatureSelect";
import { useToast } from "@/components/common/NotificationToast";
import { useAppStore } from "@/store/app";

import { createComic } from "../api/comic";
import { createWorkset, fetchWorksets } from "../api/workset";
import { fetchUsers } from "@/features/user/api/user";
import type { WorksetInfo, PreAsgnArgs } from "../types/comic";
import type { UserInfo } from "@/types/user";

// 角色定义
const ROLES = [
  { key: "isTranslator", label: "翻译", field: "assignedTranslatorAt" },
  { key: "isProofreader", label: "校对", field: "assignedProofreaderAt" },
  { key: "isTypesetter", label: "嵌字", field: "assignedTypesetterAt" },
  { key: "isRedrawer", label: "美工", field: "assignedRedrawerAt" },
  { key: "isReviewer", label: "监修", field: "assignedReviewerAt" },
] as const;

type RoleKey = (typeof ROLES)[number]["key"];

export default function ComicCreator() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currUser = useAppStore((state) => state.currUser);

  // 基本信息
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");

  // Workset 逻辑
  const [isCreatingWorkset, setIsCreatingWorkset] = useState(false);
  const [worksets, setWorksets] = useState<WorksetInfo[]>([]);
  const [selectedWorksetId, setSelectedWorksetId] = useState("");
  const [newWorksetName, setNewWorksetName] = useState("");
  const [newWorksetDesc, setNewWorksetDesc] = useState("");

  // 预分配逻辑
  const [activeRole, setActiveRole] = useState<RoleKey | null>(null);
  // 初始化时自动将当前用户加入监修
  const [assignments, setAssignments] = useState<Record<RoleKey, UserInfo[]>>(
    () => ({
      isTranslator: [],
      isProofreader: [],
      isTypesetter: [],
      isRedrawer: [],
      isReviewer: currUser ? [currUser] : [],
    }),
  );

  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<UserInfo[]>([]);

  // 加载 Worksets
  useEffect(() => {
    fetchWorksets().then(setWorksets).catch(console.error);
  }, []);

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

  const handleCreate = async () => {
    if (!author.trim() || !title.trim()) {
      showToast("info", "请填写作者和标题");
      return;
    }

    try {
      let finalWorksetId = selectedWorksetId;

      // 如果是新建模式，先创建 Workset
      if (isCreatingWorkset) {
        if (!newWorksetName.trim()) {
          showToast("info", "请填写新工作集名称");
          return;
        }
        try {
          finalWorksetId = await createWorkset(newWorksetName, newWorksetDesc);
        } catch (e) {
          showToast("error", "创建工作集失败");
          console.error(e);
          return;
        }
      } else {
        if (!finalWorksetId) {
          showToast("info", "请选择工作集");
          return;
        }
      }

      // Flatten assignments to PreAsgnArgs format
      const userMap = new Map<string, PreAsgnArgs>();

      Object.entries(assignments).forEach(([msgKey, users]) => {
        const roleKey = msgKey as RoleKey;
        users.forEach((u) => {
          if (!userMap.has(u.id)) {
            userMap.set(u.id, {
              assigneeId: u.id,
              isTranslator: false,
              isProofreader: false,
              isTypesetter: false,
              isRedrawer: false,
              isReviewer: false,
            });
          }
          const entry = userMap.get(u.id)!;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (entry as any)[roleKey] = true;
        });
      });

      await createComic({
        worksetId: finalWorksetId,
        author,
        title,
        preAsgns: Array.from(userMap.values()),
      });

      showToast("success", "漫画创建成功");
      navigate("/comic-panel");
    } catch (e) {
      console.error(e);
      showToast("error", "创建漫画失败");
    }
  };

  const checkRoleAuth = (user: UserInfo, roleKey: RoleKey) => {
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
    if (!checkRoleAuth(user, activeRole)) {
      showToast(
        "error",
        `该用户没有${ROLES.find((r) => r.key === activeRole)?.label}权限`,
      );
      return;
    }
    if (assignments[activeRole].some((u) => u.id === user.id)) {
      showToast("info", "该用户已在当前分工组中");
      return;
    }
    setAssignments((prev) => ({
      ...prev,
      [activeRole]: [...prev[activeRole], user],
    }));
    setUserSearch("");
    setUserResults([]);
  };

  const worksetOptions = useMemo(
    () => worksets.map((w) => ({ id: w.id, text: w.name })),
    [worksets],
  );

  // 切换容器相关：用于实现选择/新建两种视图的无闪烁交叉淡入淡出
  const selectRef = useRef<HTMLDivElement | null>(null);
  const createRef = useRef<HTMLDivElement | null>(null);
  const switchContainerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    // 根据当前激活面板测量高度并设置容器高度，配合 transition 实现平滑高度变化
    const activeEl = isCreatingWorkset ? createRef.current : selectRef.current;
    if (!switchContainerRef.current) return;
    if (activeEl) {
      const h = `${activeEl.offsetHeight}px`;
      // 直接设置行内高度，CSS transition 处理动画
      switchContainerRef.current.style.height = h;
    } else {
      switchContainerRef.current.style.height = "";
    }
    // 当子内容（worksets、输入值）变化时也应重新测量
  }, [
    isCreatingWorkset,
    worksets,
    newWorksetName,
    newWorksetDesc,
    selectedWorksetId,
  ]);

  // 使用 cn 分组 Tailwind 类，避免单行类名过长，便于阅读与维护
  const toggleBtnBase = cn(
    "rounded-md px-3 py-1 text-xs font-medium",
    "transition-colors duration-300 ease-in-out transform-gpu",
  );

  const userResultRowBase = cn(
    "flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm",
    "transition-colors duration-300 ease-in-out transform-gpu",
  );

  const roleBoxBase = cn(
    "group flex cursor-pointer items-center rounded-md border px-3 py-2 text-sm",
    "transition-colors duration-300 ease-in-out transform-gpu",
  );

  const deleteSpanBase = cn(
    "cursor-pointer",
    "transition duration-300 ease-in-out transform-gpu",
    "hover:text-red-400/80 hover:opacity-90 active:scale-95",
  );

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6">
      <div
        className={cn(
          "flex w-full max-w-5xl flex-col rounded-lg border-2 border-gray-200 bg-white p-8 shadow-lg",
          "animate-in fade-in slide-in-from-bottom-4 duration-500",
        )}
      >
        {/* 居中标题 */}
        <h1 className="mb-8 text-center text-2xl font-bold text-gray-900">
          录入新漫画
        </h1>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {/* 左侧：基础信息 & Workset */}
          <div className="space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Book className="h-4 w-4" />
                <span>基础信息</span>
              </div>
              <div className="space-y-4 pl-1">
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

            <section className="space-y-4">
              <div className="flex items-center justify-between text-sm font-medium text-gray-700">
                <div className="flex items-center gap-2">
                  <Folder className="h-4 w-4" />
                  <span>工作集</span>
                </div>
                {/* 简洁的内联切换器 */}
                <div className="flex rounded-lg bg-gray-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setIsCreatingWorkset(false)}
                    className={cn(
                      toggleBtnBase,
                      !isCreatingWorkset
                        ? "bg-white text-gray-800 shadow-sm"
                        : "text-gray-500 hover:text-gray-700",
                    )}
                  >
                    选择
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingWorkset(true)}
                    className={cn(
                      toggleBtnBase,
                      isCreatingWorkset
                        ? "bg-white text-gray-800 shadow-sm"
                        : "text-gray-500 hover:text-gray-700",
                    )}
                  >
                    新建
                  </button>
                </div>
              </div>

              <div className="pl-1">
                {/* 切换容器：两部分覆盖显示，测量高度并平滑过渡 */}
                <div
                  ref={switchContainerRef}
                  className="relative w-full transition-all duration-200 ease-in-out"
                  style={{ willChange: "height" }}
                >
                  <div
                    ref={createRef}
                    className={cn(
                      "absolute inset-0 w-full transition-opacity duration-200",
                      isCreatingWorkset
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0",
                    )}
                  >
                    <div className="space-y-4">
                      <IconInputRow
                        icon={<Plus className="h-4 w-4" />}
                        placeholder="新工作集名称"
                        value={newWorksetName}
                        onChange={setNewWorksetName}
                      />
                      <IconInputRow
                        icon={<Hash className="h-4 w-4" />}
                        placeholder="描述（可选）"
                        value={newWorksetDesc}
                        onChange={setNewWorksetDesc}
                      />
                    </div>
                  </div>

                  <div
                    ref={selectRef}
                    className={cn(
                      "absolute inset-0 w-full transition-opacity duration-200",
                      !isCreatingWorkset
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0",
                    )}
                  >
                    <NatureSelect
                      hintText="选择已有工作集"
                      options={worksetOptions}
                      currValue={selectedWorksetId}
                      onChange={(opt) => setSelectedWorksetId(opt.id)}
                      className="h-10"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* 右侧：预分配 */}
          <div className="space-y-8">
            <section className="flex h-full flex-col space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <User className="h-4 w-4" />
                <span>人员预分配</span>
              </div>

              <div className="flex-1 space-y-4 pl-1">
                {/* 搜索框在上方 */}
                <div className="relative">
                  <IconInputRow
                    icon={<Search className="h-4 w-4" />}
                    placeholder="搜索成员..."
                    value={userSearch}
                    onChange={setUserSearch}
                  />
                  {userResults.length > 0 && (
                    <div className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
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

                {/* 紧凑的分组展示 (纯文本行) */}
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
                              {users.map((u, idx) => {
                                // 当前用户作为监修时不可删除
                                const isCurrentUserAsReviewer =
                                  role.key === "isReviewer" &&
                                  currUser &&
                                  u.id === currUser.id;

                                return (
                                  <span key={u.id}>
                                    {isCurrentUserAsReviewer ? (
                                      <span className="cursor-default text-gray-600">
                                        {u.nickname}（你）
                                      </span>
                                    ) : (
                                      <span
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setAssignments((prev) => ({
                                            ...prev,
                                            [role.key]: prev[role.key].filter(
                                              (user) => user.id !== u.id,
                                            ),
                                          }));
                                        }}
                                        className={deleteSpanBase}
                                      >
                                        {u.nickname}
                                      </span>
                                    )}
                                    {idx < users.length - 1 && ", "}
                                  </span>
                                );
                              })}
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="mt-10 flex justify-center space-x-4 border-t border-gray-100 pt-6">
          <NatureButton
            variant="cloud"
            minWidth={8}
            onClick={() => navigate("/comic-panel")}
          >
            返回列表
          </NatureButton>
          <NatureButton onClick={handleCreate} minWidth={8}>
            创建漫画
          </NatureButton>
        </div>
      </div>
    </div>
  );
}
