import { useCallback, useEffect, useRef, useState } from "react";
import type { GetComicsOpt } from "../types/comic";
import IconInputRow from "@/components/common/IconInputRow";
import { Hash, Search, User } from "lucide-react";
import { retryWithExponentialBackoff } from "@/utils/retry";
import { NatureSelect, type Option } from "@/components/common/NatureSelect";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchComicBriefList } from "../api/comic";
import { fetchWorksets } from "@/features/comic/api/workset";
import type { ComicBrief } from "../types/comic";
import LoadingDots from "@/components/common/LodingDots";
import ComicBriefCard from "./ComicBriefCard";
import { Navigate, useNavigate } from "react-router-dom";
import { useAppStore } from "@/store/app";
import { checkUserRoles } from "@/utils/user";
import cn from "classnames";
import type { UserInfo } from "@/types/user";

export default function ComicList() {
  // 工作流阶段选项定义
  const translatingOptions: Option[] = [
    { id: "all", text: "全部" },
    { id: "not_started", text: "未开始" },
    { id: "in_progress", text: "进行中" },
    { id: "completed", text: "已完成" },
  ];

  const proofreadingOptions: Option[] = [
    { id: "all", text: "全部" },
    { id: "not_started", text: "未开始" },
    { id: "in_progress", text: "进行中" },
    { id: "completed", text: "已完成" },
  ];

  const typesettingOptions: Option[] = [
    { id: "all", text: "全部" },
    { id: "not_started", text: "未开始" },
    { id: "in_progress", text: "进行中" },
    { id: "completed", text: "已完成" },
  ];

  const reviewingOptions: Option[] = [
    { id: "all", text: "全部" },
    { id: "not_started", text: "未开始" },
    { id: "completed", text: "已完成" },
  ];

  const uploadingOptions: Option[] = [
    { id: "all", text: "全部" },
    { id: "not_started", text: "未开始" },
    { id: "completed", text: "已完成" },
  ];

  // Workset 筛选选项
  const [worksetOptions, setWorksetOptions] = useState<Option[]>([
    { id: "all", text: "全部" },
  ]);
  const [worksetFilter, setWorksetFilter] = useState<string>("all");

  const [isLoading, setIsLoading] = useState(false);
  const [comicList, setComicList] = useState<ComicBrief[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // 工作流阶段当前选择的状态（用于控制 NatureSelect）
  const [translatingFilter, setTranslatingFilter] = useState<string>("all");
  const [proofreadingFilter, setProofreadingFilter] = useState<string>("all");
  const [typesettingFilter, setTypesettingFilter] = useState<string>("all");
  const [reviewingFilter, setReviewingFilter] = useState<string>("all");
  const [uploadingFilter, setUploadingFilter] = useState<string>("all");

  // 使用 Ref 来实时追踪 offset，避免闭包问题和不必要的渲染
  const offsetRef = useRef(0);
  const [filter, setFilter] = useState<GetComicsOpt>({
    offset: 0,
    limit: 20, // 默认给个基准值，后续由 calcCapacity 覆盖
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  const { showToast } = useToast();

  // 获取 workset 列表
  useEffect(() => {
    fetchWorksets()
      .then((worksets) => {
        const opts = worksets.map((ws) => ({
          id: ws.index.toString(),
          text: `${ws.index}. ${ws.name}`,
        }));
        setWorksetOptions([{ id: "all", text: "全部" }, ...opts]);
      })
      .catch((err) => {
        console.error("获取作品集列表失败:", err);
        showToast("error", "获取作品集列表失败", 3000);
      });
  }, [showToast]);

  // 计算容量：返回建议的 limit（不直接触发网络请求），上限 30
  const calcCapacity = useCallback((): number | undefined => {
    if (!containerRef.current) return undefined;

    const { clientWidth, clientHeight } = containerRef.current;

    const cardW = 560;
    const cardH = 80;
    const gap = 10;

    const cols = Math.floor((clientWidth + gap) / (cardW + gap));
    const rows = Math.floor((clientHeight + gap) / (cardH + gap));

    const calculatedLimit = Math.max(cols * rows * 2, 10);
    const newLimit = Math.min(calculatedLimit, 30); // 强制上限 30

    console.debug(
      `[Calc Capacity] container: ${clientWidth}x${clientHeight}, cols: ${cols}, rows: ${rows}, calculated: ${calculatedLimit}, final limit: ${newLimit}`,
    );

    return newLimit;
  }, []);

  // 统一加载函数
  const loadComics = useCallback(
    async (currentFilter: GetComicsOpt, append: boolean) => {
      setIsLoading(true);
      try {
        // 使用带指数退避的重试机制（最多重试 3 次）
        const resList = await retryWithExponentialBackoff(
          () => fetchComicBriefList(currentFilter),
          3,
          1000,
        );

        if (resList.length === 0) {
          // 如果是首次请求（offset 为 0）或非追加模式，应该替换为空列表
          if (!append || currentFilter.offset === 0) {
            setComicList([]);
          }

          // 没有更多数据了
          setHasMore(false);

          // 保持 offset 不变（仍为当前请求的 offset）
          offsetRef.current = currentFilter.offset;
        } else {
          setComicList((prev) => (append ? [...prev, ...resList] : resList));

          // 如果返回数量达到 limit，说明可能还有更多
          setHasMore(resList.length >= currentFilter.limit);

          // 更新记录当前的 offset 偏移量
          offsetRef.current = currentFilter.offset + resList.length;
        }
      } catch (error) {
        console.log("Load Comics Error:", error);
        showToast("error", "获取漫画完全失败", 3000);
        // 请求失败后，阻止继续向下滑动加载（让哨兵节点失效）
        setHasMore(false);
      } finally {
        setIsLoading(false);
      }
    },
    [showToast],
  );

  // 初始化加载：当 limit 计算完成后执行一次
  useEffect(() => {
    // 先计算出容纳量，再用该 limit 发起首个请求，避免使用初始的基准值（20）
    const newLimit = calcCapacity() ?? filter.limit;

    // 同步更新 filter 状态（不会阻塞下一行使用 newLimit）
    setFilter((prev) => ({ ...prev, limit: newLimit }));

    // 初始请求 offset 强制为 0，使用计算好的 limit
    loadComics({ ...filter, offset: 0, limit: newLimit }, false);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calcCapacity]); // 注意：这里只在挂载时根据计算出的 limit 加载第一页

  // 滚动加载监听
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // 关键防御：只有非加载中、有更多数据、且列表已有数据时才触发
        if (
          entries[0].isIntersecting &&
          !isLoading &&
          hasMore &&
          comicList.length > 0
        ) {
          console.debug("[Load More] triggering...", offsetRef.current);
          loadComics({ ...filter, offset: offsetRef.current }, true);
        }
      },
      { threshold: 0.1 },
    );

    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [isLoading, hasMore, comicList.length, filter, loadComics]);

  // 搜索处理
  const handleSearchClick = () => {
    offsetRef.current = 0;
    setHasMore(true);
    loadComics({ ...filter, offset: 0 }, false);
  };

  // 重置处理
  const handleReset = () => {
    const resetFilter: GetComicsOpt = {
      author: undefined,
      title: undefined,
      worksetIndex: undefined,
      index: undefined,
      translatingNotStarted: undefined,
      translatingInProgress: undefined,
      translatingCompleted: undefined,
      proofreadingNotStarted: undefined,
      proofreadingInProgress: undefined,
      proofreadingCompleted: undefined,
      typesettingNotStarted: undefined,
      typesettingInProgress: undefined,
      typesettingCompleted: undefined,
      reviewingNotStarted: undefined,
      reviewingCompleted: undefined,
      uploadingNotStarted: undefined,
      uploadingCompleted: undefined,
      limit: filter.limit,
      offset: 0,
    };

    setFilter(resetFilter);
    setWorksetFilter("all");
    setTranslatingFilter("all");
    setProofreadingFilter("all");
    setTypesettingFilter("all");
    setReviewingFilter("all");
    setUploadingFilter("all");
    offsetRef.current = 0;
    setHasMore(true);
    loadComics(resetFilter, false);
  };

  const navigate = useNavigate();

  // 导航到新建页
  const handleNavigateToCreator = () => {
    console.debug("[Navigate] to /comic-panel/creator");
    navigate("/comic-panel/creator");
  };

  // 卡片点击导航到详情页
  const handleComicCardClick = (comicId: string) => {
    navigate(`/comic-panel/detail/${comicId}`);
  };

  // Workset 筛选处理
  const handleWorksetChange = (opt: Option) => {
    setWorksetFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      worksetIndex: opt.id === "all" ? undefined : opt.id,
    }));
  };

  // 工作流阶段筛选器处理函数
  const handleTranslatingChange = (opt: Option) => {
    setTranslatingFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      translatingNotStarted: opt.id === "not_started" ? true : undefined,
      translatingInProgress: opt.id === "in_progress" ? true : undefined,
      translatingCompleted: opt.id === "completed" ? true : undefined,
    }));
  };

  const handleProofreadingChange = (opt: Option) => {
    setProofreadingFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      proofreadingNotStarted: opt.id === "not_started" ? true : undefined,
      proofreadingInProgress: opt.id === "in_progress" ? true : undefined,
      proofreadingCompleted: opt.id === "completed" ? true : undefined,
    }));
  };

  const handleTypesettingChange = (opt: Option) => {
    setTypesettingFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      typesettingNotStarted: opt.id === "not_started" ? true : undefined,
      typesettingInProgress: opt.id === "in_progress" ? true : undefined,
      typesettingCompleted: opt.id === "completed" ? true : undefined,
    }));
  };

  const handleReviewingChange = (opt: Option) => {
    setReviewingFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      reviewingNotStarted: opt.id === "not_started" ? true : undefined,
      reviewingCompleted: opt.id === "completed" ? true : undefined,
    }));
  };

  const handleUploadingChange = (opt: Option) => {
    setUploadingFilter(opt.id);
    setFilter((prev) => ({
      ...prev,
      uploadingNotStarted: opt.id === "not_started" ? true : undefined,
      uploadingCompleted: opt.id === "completed" ? true : undefined,
    }));
  };

  const currUser: UserInfo | null = useAppStore((s) => s.currUser);
  if (!currUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-full w-full flex-col px-3 py-2">
      {/** 筛选栏区域，整合搜索栏 */}
      <div className="flex flex-col rounded-lg bg-white">
        {/* 搜索栏 */}
        <div className="flex h-12 w-full flex-row items-center space-x-2 px-14">
          <IconInputRow
            icon={<User />}
            className="flex-1"
            placeholder="输入作者名搜索"
            value={filter.author ?? ""}
            onChange={(val) => setFilter((p) => ({ ...p, author: val }))}
          />
          <IconInputRow
            icon={<Search />}
            className="flex-1"
            placeholder="输入标题搜索"
            value={filter.title ?? ""}
            onChange={(val) => setFilter((p) => ({ ...p, title: val }))}
          />
          <IconInputRow
            icon={<Hash />}
            numeric
            className="flex-1"
            placeholder="漫画序号"
            value={filter.index?.toString() ?? ""}
            onChange={(val) =>
              setFilter((p) => ({
                ...p,
                index: val ? parseInt(val, 10) : undefined,
              }))
            }
          />
          <NatureButton onClick={handleSearchClick}>搜索</NatureButton>
          <NatureButton variant="rose" onClick={handleReset}>
            清除
          </NatureButton>
          {checkUserRoles(currUser, ["admin"]) && (
            <NatureButton variant="cloud" onClick={handleNavigateToCreator}>
              新建
            </NatureButton>
          )}
        </div>

        {/** 工作流阶段筛选区 */}
        <div
          className={cn(
            "mb-2 flex h-10 w-full flex-row",
            "items-center space-x-3",
            "px-16",
          )}
        >
          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">作品集</span>
            <NatureSelect
              hintText="选择作品集"
              options={worksetOptions}
              currValue={worksetFilter}
              onChange={handleWorksetChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>

          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">翻译</span>
            <NatureSelect
              hintText="选择状态"
              options={translatingOptions}
              currValue={translatingFilter}
              onChange={handleTranslatingChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>

          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">校对</span>
            <NatureSelect
              hintText="选择状态"
              options={proofreadingOptions}
              currValue={proofreadingFilter}
              onChange={handleProofreadingChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>

          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">嵌字</span>
            <NatureSelect
              hintText="选择状态"
              options={typesettingOptions}
              currValue={typesettingFilter}
              onChange={handleTypesettingChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>

          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">监修</span>
            <NatureSelect
              hintText="选择状态"
              options={reviewingOptions}
              currValue={reviewingFilter}
              onChange={handleReviewingChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>

          <div className="flex flex-1 items-center space-x-2">
            <span className="text-sm font-medium text-slate-600">上传</span>
            <NatureSelect
              hintText="选择状态"
              options={uploadingOptions}
              currValue={uploadingFilter}
              onChange={handleUploadingChange}
              maxHeight={10}
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* 列表区 */}
      <div
        ref={containerRef}
        className={cn(
          "flex-1 overflow-y-auto bg-transparent py-2",
          "mt-3 border-t-2 border-gray-200",
        )}
      >
        <div className="grid grid-cols-[repeat(auto-fill,560px)] justify-center gap-4">
          {comicList.map((comic) => (
            <div
              key={comic.id}
              onClick={() => handleComicCardClick(comic.id)}
              className="cursor-pointer"
            >
              <ComicBriefCard brief={comic} />
            </div>
          ))}
        </div>

        {/* 哨兵节点 */}
        <div ref={observerTarget} className="flex justify-center py-4">
          {isLoading ? (
            <LoadingDots />
          ) : !hasMore && comicList.length > 0 ? (
            <span className="text-xs text-gray-400">没有更多了 O^O</span>
          ) : (
            <span className="text-xs text-gray-400">
              没有符合条件的漫画 TvT
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
