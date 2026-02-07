import { useLoaderData, useNavigate, useRevalidator } from "react-router-dom";
import { useState, useRef } from "react";
import cn from "classnames";
import type { ComicDetailData } from "@/pages/loader/ComicDetail.loader";
import type { ComicAsgnInfo } from "@/features/comic/types/comic";
import { useAppStore } from "@/store/app";
import StatsTab from "./StatsTab";
import TrendChart from "./TrendChart";
import PagePreviewList from "./PagePreviewList";
import NatureButton from "@/components/common/NatureButton";
import LazyImage from "@/components/common/LazyImage";
import { useConfirm } from "@/components/common/ConfirmDialog";
import JoinProjectDialog from "./dialogs/JoinProjectDialog";
import EditComicDialog from "./dialogs/EditComicDialog";
import DownloadProgressModal from "./dialogs/DownloadProgressModal";
import UploadDataModal from "./dialogs/UploadDataModal";
import { deleteAssignment } from "../api/assignment";
import { updateComic } from "../api/comic";
import httpClient from "@/utils/httpClient";
import {
  downloadComicBundle,
  type DownloadProgress,
} from "../utils/downloader";
import { useToast } from "@/components/common/NotificationToast";
import {
  getTranslationStatus,
  getProofreadingStatus,
  getTypesettingStatus,
  getReviewingStatus,
} from "../utils/progressStatus";

type ViewMode = "chart" | "preview";

type Status = "completed" | "in_progress" | "not_started";

/**
 * 漫画详情页
 * 展示漫画信息、分配、统计及多视图内容区
 */
export default function ComicDetail() {
  const { info, assignments, pages, stats } =
    useLoaderData() as ComicDetailData;
  const currUser = useAppStore((state) => state.currUser);
  const navigate = useNavigate();
  const revalidator = useRevalidator();

  const [viewMode, setViewMode] = useState<ViewMode>("chart");

  // 对话框状态
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // 操作状态
  const [isLeaving, setIsLeaving] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 下载状态
  const [downloadProgress, setDownloadProgress] =
    useState<DownloadProgress | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 确认对话框
  const { confirm } = useConfirm();
  const { showToast } = useToast();

  // 检查项目是否已完结
  const isProjectCompleted = !!info.uploadingCompletedAt;

  // 判断当前用户是否已分配到此项目
  const currentUserAssignment = currUser
    ? assignments.find((asgn) => asgn.assigneeId === currUser.id)
    : undefined;

  // 判断当前用户是否为 reviewer
  const isReviewer = currentUserAssignment?.isReviewer ?? false;

  const entireTitle = `[${info.worksetIndex}-${info.index}]【${info.author}】${info.title}`;

  // 封面图：取第一页的 ossUrl（仅当已上传且 URL 有效时）
  const coverUrl =
    pages.length > 0 && pages[0].uploaded && pages[0].ossUrl
      ? pages[0].ossUrl
      : undefined;

  // 辅助函数：获取指定角色的人员名单
  const getAssigneeNames = (
    checkFn: (asgn: ComicAsgnInfo) => boolean,
  ): string => {
    const names = assignments.filter(checkFn).map((a) => a.assigneeNickname);
    return names.length > 0 ? names.join("、") : "无";
  };

  // 辅助函数：根据状态返回样式类名（仅背景色）
  const getStatusStyles = (status: Status) => {
    switch (status) {
      case "completed":
        return "bg-emerald-50";
      case "in_progress":
        return "bg-amber-50";
      case "not_started":
        return "bg-slate-50";
    }
  };

  // 定义4个阶段的数据
  const phases = [
    {
      label: "翻译",
      phaseKey: "translating" as const,
      assignees: getAssigneeNames((a) => a.isTranslator),
      status: getTranslationStatus(info) as Status,
    },
    {
      label: "校对",
      phaseKey: "proofreading" as const,
      assignees: getAssigneeNames((a) => a.isProofreader),
      status: getProofreadingStatus(info) as Status,
    },
    {
      label: "嵌字",
      phaseKey: "typesetting" as const,
      assignees: getAssigneeNames((a) => a.isTypesetter),
      status: getTypesettingStatus(info) as Status,
    },
    {
      label: "监修",
      phaseKey: "reviewing" as const,
      assignees: getAssigneeNames((a) => a.isReviewer),
      status: getReviewingStatus(info) as Status,
    },
  ];

  // 判断当前用户是否可以推进某个阶段
  const canAdvancePhase = (
    phaseKey: "translating" | "proofreading" | "typesetting" | "reviewing",
    status: Status,
  ): boolean => {
    if (!currentUserAssignment || status === "completed") {
      return false;
    }

    // 监修（总负责人）可以推进任意阶段
    if (currentUserAssignment.isReviewer) {
      return true;
    }

    switch (phaseKey) {
      case "translating":
        return currentUserAssignment.isTranslator;
      case "proofreading":
        return currentUserAssignment.isProofreader;
      case "typesetting":
        // 美工视为嵌字
        return (
          currentUserAssignment.isTypesetter || currentUserAssignment.isRedrawer
        );
      case "reviewing":
        return currentUserAssignment.isReviewer;
      default:
        return false;
    }
  };

  // 处理点击阶段推进
  const handlePhaseClick = async (
    phaseKey: "translating" | "proofreading" | "typesetting" | "reviewing",
    currentStatus: Status,
  ) => {
    if (!canAdvancePhase(phaseKey, currentStatus)) {
      return;
    }

    // 阶段名称映射
    const phaseNames = {
      translating: "翻译",
      proofreading: "校对",
      typesetting: "嵌字",
      reviewing: "监修",
    };

    // 监修只有未开始和完成两个状态，其他阶段有开始、进行中、完成三个状态
    const actionText =
      phaseKey === "reviewing"
        ? "完成"
        : currentStatus === "not_started"
          ? "开始"
          : "完成";

    const isConfirmed = await confirm({
      title: `${actionText}${phaseNames[phaseKey]}阶段`,
      content: `确定要标记${actionText}${phaseNames[phaseKey]}阶段吗？`,
      variant: "mist",
      confirmText: `确定`,
    });

    if (!isConfirmed) {
      return;
    }

    try {
      let updates: Parameters<typeof updateComic>[1] = {};

      // 根据当前状态和阶段，决定要更新的字段
      if (phaseKey === "translating") {
        updates =
          currentStatus === "not_started"
            ? { translatingStarted: true }
            : { translatingCompleted: true };
      } else if (phaseKey === "proofreading") {
        updates =
          currentStatus === "not_started"
            ? { proofreadingStarted: true }
            : { proofreadingCompleted: true };
      } else if (phaseKey === "typesetting") {
        updates =
          currentStatus === "not_started"
            ? { typesettingStarted: true }
            : { typesettingCompleted: true };
      } else if (phaseKey === "reviewing") {
        // 监修阶段没有"进行中"状态，直接完成
        updates = { reviewingCompleted: true };
      }

      await updateComic(info.id, updates);
      revalidator.revalidate();
    } catch (err) {
      console.error("更新阶段状态失败:", err);
      alert(err instanceof Error ? err.message : "更新阶段状态失败");
    }
  };

  // 退出项目处理
  const handleLeaveProject = async () => {
    if (!currentUserAssignment) return;

    const isConfirmed = await confirm({
      title: "确认退出项目",
      content: "确定要退出此项目吗？退出后你将不再参与此项目的任何工作。",
      variant: "rose",
      confirmText: "确认退出",
    });

    if (!isConfirmed) {
      return;
    }

    setIsLeaving(true);
    try {
      await deleteAssignment(currentUserAssignment.id);
      revalidator.revalidate();
    } catch (err) {
      console.error("退出项目失败:", err);
      alert(err instanceof Error ? err.message : "退出项目失败");
    } finally {
      setIsLeaving(false);
    }
  };

  // 完结项目处理
  const handleFinishProject = async () => {
    const isConfirmed = await confirm({
      title: "确认完结项目",
      content: "确定要完结此项目吗？完结后将不能再进行任何修改操作。",
      variant: "rose",
      confirmText: "确认完结",
    });

    if (!isConfirmed) {
      return;
    }

    setIsFinishing(true);
    try {
      await updateComic(info.id, { uploadingCompleted: true });
      revalidator.revalidate();
    } catch (err) {
      console.error("完结项目失败:", err);
      alert(err instanceof Error ? err.message : "完结项目失败");
    } finally {
      setIsFinishing(false);
    }
  };

  const handleDeleteProject = async () => {
    const isConfirmed = await confirm({
      title: "确认删除项目",
      content: "删除后无法恢复，确定继续吗？",
      variant: "rose",
      confirmText: "确认删除",
    });

    if (!isConfirmed) {
      return;
    }

    setIsDeleting(true);

    try {
      await httpClient.delete(`/comics/${info.id}`);
      showToast("success", "项目已删除");
      navigate("/comic-panel");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "删除项目失败";
      showToast("error", msg);
    } finally {
      setIsDeleting(false);
    }
  };

  // 下载数据处理
  const handleDownloadData = async () => {
    // 创建 AbortController
    abortControllerRef.current = new AbortController();

    // 打开进度 Modal
    setIsDownloadModalOpen(true);
    setDownloadProgress({
      status: "preparing",
      message: "准备下载...",
      percent: 0,
    });

    try {
      await downloadComicBundle(
        info.id,
        entireTitle,
        pages,
        abortControllerRef.current.signal,
        (progress) => {
          setDownloadProgress(progress);
        },
      );
    } catch (err) {
      console.error("下载失败:", err);
      // 提取可读错误信息
      const msg =
        typeof err === "string"
          ? err
          : err && typeof err === "object" && "message" in err
            ? (err as Error).message
            : "下载失败";

      // 终止下载并清理状态
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch (e) {
          console.warn("abort error:", e);
        }
      }

      showToast("error", msg, 5000);
      setDownloadProgress({
        status: "error",
        message: msg,
        percent: 0,
      });
      setIsDownloadModalOpen(false);
      abortControllerRef.current = null;
    }
  };

  // 取消下载
  const handleCancelDownload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // 关闭下载 Modal
  const handleCloseDownloadModal = () => {
    setIsDownloadModalOpen(false);
    setDownloadProgress(null);
    abortControllerRef.current = null;
  };

  return (
    <div className="flex h-full w-full gap-6 overflow-hidden bg-gray-50 p-6">
      {/* 左侧侧边栏：封面 + 操作按钮 */}
      <div className="flex h-full w-40 shrink-0 flex-col gap-4">
        {/* 封面 */}
        <div
          className={cn(
            "overflow-hidden rounded-lg border-2 border-gray-200 bg-white shadow-sm",
          )}
          style={{ aspectRatio: "0.7", height: "auto" }}
        >
          <LazyImage src={coverUrl} alt="封面" className="h-full w-full" />
        </div>

        {/* 顶部操作按钮组 */}
        <div className="flex flex-col gap-2">
          {/* 返回列表按钮 - 始终显示 */}
          <NatureButton
            onClick={() => navigate("/comic-panel")}
            variant="cloud"
            minWidth={0}
            className="w-full"
          >
            返回列表
          </NatureButton>

          {/* 如果项目已完结，只显示返回列表按钮 */}
          {!isProjectCompleted && currUser && (
            <>
              {/* 开始翻校按钮 - 仅 翻译 或 校对 可见 */}
              {(currentUserAssignment?.isTranslator ||
                currentUserAssignment?.isProofreader) && (
                <NatureButton
                  onClick={() => {
                    // TODO: 实现开始翻校逻辑
                  }}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  开始翻校
                </NatureButton>
              )}

              {/* 下载数据按钮 - 仅 嵌字、美工、监修 可见 */}
              {(currentUserAssignment?.isTypesetter ||
                currentUserAssignment?.isRedrawer ||
                currentUserAssignment?.isReviewer) && (
                <NatureButton
                  onClick={handleDownloadData}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  下载数据
                </NatureButton>
              )}

              {/* 上传数据按钮 - 仅 翻译、校对、监修 可见 */}
              {(currentUserAssignment?.isTranslator ||
                currentUserAssignment?.isProofreader ||
                currentUserAssignment?.isReviewer) && (
                <NatureButton
                  onClick={() => setIsUploadModalOpen(true)}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  上传数据
                </NatureButton>
              )}

              {/* 修改信息按钮 - 仅 reviewer 可见 */}
              {isReviewer && (
                <NatureButton
                  onClick={() => setIsEditDialogOpen(true)}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  修改信息
                </NatureButton>
              )}

              {/* 上传图片按钮 - 只有 reviewer 可见 */}
              {isReviewer && (
                <NatureButton
                  onClick={() => {
                    navigate(`/comic-panel/detail/${info.id}/page-upload`);
                  }}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  上传图片
                </NatureButton>
              )}

              {/* 加入项目按钮 - 仅未加入用户可见 */}
              {!currentUserAssignment && (
                <NatureButton
                  onClick={() => setIsJoinDialogOpen(true)}
                  variant="mist"
                  minWidth={0}
                  className="w-full"
                >
                  加入项目
                </NatureButton>
              )}
            </>
          )}
        </div>

        {/* 底部操作按钮组 */}
        {!isProjectCompleted && currUser && (
          <div className="mt-auto flex flex-col gap-2">
            {/* 退出项目按钮 - 仅已加入用户可见 */}
            {currentUserAssignment && (
              <NatureButton
                onClick={handleLeaveProject}
                variant="rose"
                minWidth={0}
                className="w-full"
                disabled={isLeaving}
              >
                {isLeaving ? "退出中..." : "退出项目"}
              </NatureButton>
            )}

            {/* 完结项目按钮 - 仅 reviewer 可见 */}
            {isReviewer && (
              <NatureButton
                onClick={handleFinishProject}
                variant="rose"
                minWidth={0}
                className="w-full"
                disabled={isFinishing}
              >
                {isFinishing ? "完结中..." : "完结项目"}
              </NatureButton>
            )}
            {isReviewer && (
              <NatureButton
                onClick={handleDeleteProject}
                variant="rose"
                minWidth={0}
                className="w-full"
                disabled={isDeleting}
              >
                {isDeleting ? "删除中..." : "删除项目"}
              </NatureButton>
            )}
          </div>
        )}
      </div>

      {/* 右侧主内容区 */}
      <div className="flex flex-1 flex-col gap-4 overflow-hidden">
        {/* 顶部信息栏 */}
        <div className="shrink-0 rounded-lg border-2 border-slate-300 bg-white p-4 shadow-sm">
          {/* 标题 */}
          <h1 className="mb-4 text-2xl font-bold text-gray-800">
            {entireTitle}
          </h1>

          {/* 分工与统计 */}
          <div className="flex gap-6">
            {/* 左侧：分工进度与成员 */}
            <div className="flex flex-1 flex-col gap-2">
              {phases.map((phase) => {
                const canAdvance = canAdvancePhase(
                  phase.phaseKey,
                  phase.status,
                );
                return (
                  <div
                    key={phase.label}
                    onClick={() =>
                      handlePhaseClick(phase.phaseKey, phase.status)
                    }
                    className={cn(
                      "rounded-lg border-2 px-2 py-2 text-[14px] transition-colors",
                      getStatusStyles(phase.status),
                      "border-slate-300/80 shadow-sm",
                      // 只有可交互时才添加hover效果和cursor
                      canAdvance &&
                        "cursor-pointer hover:border-emerald-400/50",
                    )}
                  >
                    <span className="font-semibold text-gray-700">
                      {phase.label}：
                    </span>
                    <span className="text-gray-600">{phase.assignees}</span>
                  </div>
                );
              })}
            </div>

            {/* 右侧：统计数据 (2x2网格) */}
            <div className="grid w-42 grid-cols-2 grid-rows-2 gap-2">
              <StatsTab
                title="总页数"
                value={stats.totalPages}
                status="not_started"
              />
              <StatsTab
                title="总单元数"
                value={stats.totalUnits}
                status="not_started"
              />
              <StatsTab
                title="已翻译"
                value={stats.translatedUnits}
                status="not_started"
              />
              <StatsTab
                title="已校对"
                value={stats.provedUnits}
                status="not_started"
              />
            </div>
          </div>
        </div>

        {/* 多视图内容区 */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg border-2 border-gray-300 bg-white shadow-md">
          {/* Tab 切换 */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setViewMode("chart")}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                viewMode === "chart"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-600 hover:text-gray-800",
              )}
            >
              趋势图
            </button>
            <button
              onClick={() => setViewMode("preview")}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                viewMode === "preview"
                  ? "border-b-2 border-blue-500 text-blue-600"
                  : "text-gray-600 hover:text-gray-800",
              )}
            >
              内容预览
            </button>
          </div>

          {/* 内容区 */}
          <div className="flex-1 overflow-hidden">
            {viewMode === "chart" ? (
              <TrendChart pages={pages} />
            ) : (
              <PagePreviewList pages={pages} />
            )}
          </div>
        </div>
      </div>

      {/* 对话框组件 */}
      {currUser && (
        <>
          {/* 加入项目对话框 */}
          <JoinProjectDialog
            isOpen={isJoinDialogOpen}
            onClose={() => setIsJoinDialogOpen(false)}
            comicId={info.id}
            currentUser={currUser}
          />

          {/* 编辑漫画信息对话框 */}
          <EditComicDialog
            isOpen={isEditDialogOpen}
            onClose={() => setIsEditDialogOpen(false)}
            comic={info}
          />
        </>
      )}

      {/* 下载进度对话框 */}
      <DownloadProgressModal
        isOpen={isDownloadModalOpen}
        progress={downloadProgress}
        onCancel={handleCancelDownload}
        onClose={handleCloseDownloadModal}
      />

      {/* 上传数据对话框 */}
      <UploadDataModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        comicId={info.id}
        onSuccess={() => {
          revalidator.revalidate();
        }}
      />
    </div>
  );
}
