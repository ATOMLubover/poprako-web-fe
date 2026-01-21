import { useCallback, useEffect, useRef, useState } from "react";
import type { GetComicsOpt } from "../types/comic";
import IconInputRow from "@/components/common/IconInputRow";
import { Search } from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchComicBriefList } from "../api/comic";
import type { ComicBrief } from "../types/comic";
import LoadingDots from "@/components/common/LodingDots";
import ComicBriefCard from "./ComicBriefCard";
import { Navigate, useNavigate } from "react-router-dom";
import { useAppStore } from "@/store/app";
import { checkUserRoles } from "@/utils/user";
import cn from "classnames";
import type { UserInfo } from "@/types/user";

export default function ComicList() {
  const [isLoading, setIsLoading] = useState(false);
  const [comicList, setComicList] = useState<ComicBrief[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // 使用 Ref 来实时追踪 offset，避免闭包问题和不必要的渲染
  const offsetRef = useRef(0);
  const [filter, setFilter] = useState<GetComicsOpt>({
    offset: 0,
    limit: 20, // 默认给个基准值，后续由 calcCapacity 覆盖
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  const { showToast } = useToast();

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
        const resList = await fetchComicBriefList(currentFilter);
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
        showToast("error", "获取漫画失败", 3000);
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
      worksetId: undefined,
      index: undefined,
      limit: filter.limit,
      offset: 0,
    };

    setFilter(resetFilter);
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
            icon={<Search />}
            className="flex-1"
            placeholder="输入关键字搜索（暂未实现）"
            value={filter.title ?? ""}
            onChange={(val) => setFilter((p) => ({ ...p, title: val }))}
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
