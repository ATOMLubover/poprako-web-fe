import { useLoaderData } from "react-router-dom";
import { useState } from "react";
import cn from "classnames";
import type { ComicDetailData } from "@/pages/loader/ComicDetail.loader";
import type { ComicAsgnInfo } from "@/features/comic/types/comic";
import { useAppStore } from "@/store/app";
import StatsTab from "./StatsTab";
import TrendChart from "./TrendChart";
import PagePreviewList from "./PagePreviewList";
import NatureButton from "@/components/common/NatureButton";
import LazyImage from "@/components/common/LazyImage";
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

  const [viewMode, setViewMode] = useState<ViewMode>("chart");

  // 判断当前用户是否为 reviewer
  const isReviewer = currUser
    ? assignments.some(
        (asgn) => asgn.assigneeId === currUser.id && asgn.isReviewer,
      )
    : false;

  const entireTitle = `[${info.worksetIndex}-${info.index}]【${info.author}】${info.title}`;

  // 封面图：取第一页的 ossUrl
  const coverUrl = pages.length > 0 ? pages[0].ossUrl : "";

  // 辅助函数：获取指定角色的人员名单
  const getAssigneeNames = (
    checkFn: (asgn: ComicAsgnInfo) => boolean,
  ): string => {
    const names = assignments.filter(checkFn).map((a) => a.assigneeNickname);
    return names.length > 0 ? names.join("、") : "无";
  };

  // 辅助函数：根据状态返回样式类名
  const getStatusStyles = (status: Status) => {
    switch (status) {
      case "completed":
        return "border-emerald-400 bg-emerald-50";
      case "in_progress":
        return "border-amber-400 bg-amber-50";
      case "not_started":
        return "border-slate-300 bg-slate-50";
    }
  };

  // 定义4个阶段的数据
  const phases = [
    {
      label: "翻译",
      assignees: getAssigneeNames((a) => a.isTranslator),
      status: getTranslationStatus(info) as Status,
    },
    {
      label: "校对",
      assignees: getAssigneeNames((a) => a.isProofreader),
      status: getProofreadingStatus(info) as Status,
    },
    {
      label: "嵌字",
      assignees: getAssigneeNames((a) => a.isTypesetter),
      status: getTypesettingStatus(info) as Status,
    },
    {
      label: "监修",
      assignees: getAssigneeNames((a) => a.isReviewer),
      status: getReviewingStatus(info) as Status,
    },
  ];

  return (
    <div className="flex h-full w-full gap-6 overflow-hidden bg-gray-50 p-6">
      {/* 左侧侧边栏：封面 + 操作按钮 */}
      <div className="flex w-60 shrink-0 flex-col gap-4">
        {/* 封面 */}
        <div
          className={cn(
            "overflow-hidden rounded-lg border-2 border-gray-200 bg-white shadow-sm",
          )}
          style={{ aspectRatio: "0.7", height: "auto" }}
        >
          {coverUrl ? (
            <LazyImage src={coverUrl} alt="封面" className="h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center bg-gray-100 text-gray-400">
              暂无封面
            </div>
          )}
        </div>

        {/* 操作按钮组 */}
        <div className="flex flex-col gap-2">
          <NatureButton
            onClick={() => {
              console.log("加入项目");
            }}
            variant="mist"
            minWidth={0}
            className="w-full"
          >
            加入项目
          </NatureButton>

          {isReviewer && (
            <NatureButton
              onClick={() => {
                console.log("修改信息");
              }}
              variant="cloud"
              minWidth={0}
              className="w-full"
            >
              修改信息
            </NatureButton>
          )}

          <NatureButton
            onClick={() => {
              console.log("上传图片");
            }}
            variant="mist"
            minWidth={0}
            className="w-full"
          >
            上传图片
          </NatureButton>

          <NatureButton
            onClick={() => {
              console.log("完结项目");
            }}
            variant="rose"
            minWidth={0}
            className="w-full"
          >
            完结项目
          </NatureButton>
        </div>
      </div>

      {/* 右侧主内容区 */}
      <div className="flex flex-1 flex-col gap-4 overflow-hidden">
        {/* 顶部信息栏 */}
        <div className="shrink-0 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          {/* 标题 */}
          <h1 className="mb-4 text-2xl font-bold text-gray-800">
            {entireTitle}
          </h1>

          {/* 分工与统计 */}
          <div className="flex gap-6">
            {/* 左侧：分工成员 */}
            <div className="flex flex-1 flex-col gap-2">
              {phases.map((phase) => (
                <div
                  key={phase.label}
                  className={cn(
                    "rounded-lg border-2 px-2 py-2 text-[14px]",
                    getStatusStyles(phase.status),
                  )}
                >
                  <span className="font-semibold text-gray-700">
                    {phase.label}：
                  </span>
                  <span className="text-gray-600">{phase.assignees}</span>
                </div>
              ))}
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
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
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
    </div>
  );
}
