import { useCallback, useEffect, useRef, useState } from "react";
import type { FilterOpt } from "../types/userList";
import IconInputRow from "@/components/common/IconInputRow";
import { MessageCircle, Search } from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchUsers } from "../api/user";
import type { UserInfo } from "@/types/user";
import LoadingDots from "@/components/common/LodingDots";
import UserCard from "./UserCard";
import { Navigate, useLoaderData, useNavigate } from "react-router-dom";
import { checkUserRoles } from "@/utils/user";
import cn from "classnames";
import NatureSwitchButton from "@/components/common/NatureSwitchButton";

export default function UserList() {
  const [isLoading, setIsLoading] = useState(false);
  const [userList, setUserList] = useState<UserInfo[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // 使用 Ref 来实时追踪 offset，避免闭包问题和不必要的渲染
  const offsetRef = useRef(0);
  const [filter, setFilter] = useState<FilterOpt>({
    offset: 0,
    limit: 20, // 默认给个基准值
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  const { showToast } = useToast();

  // 计算容量：返回建议的 limit（不直接触发网络请求）
  const calcCapacity = useCallback((): number | undefined => {
    if (!containerRef.current) return undefined;

    const { clientWidth, clientHeight } = containerRef.current;

    const cardW = 320;
    const cardH = 100;

    const gap = 10;

    const cols = Math.floor((clientWidth + gap) / (cardW + gap));
    const rows = Math.floor((clientHeight + gap) / (cardH + gap));

    const newLimit = Math.max(cols * rows * 2, 10);

    console.debug(
      `[Calc Capacity] container: ${clientWidth}x${clientHeight}, cols: ${cols}, rows: ${rows}, limit: ${newLimit}`,
    );

    return newLimit;
  }, []);

  // 统一加载函数
  const loadUsers = useCallback(
    async (currentFilter: FilterOpt, append: boolean) => {
      setIsLoading(true);
      try {
        const resList = await fetchUsers(currentFilter);
        if (resList.length === 0) {
          // 如果是首次请求（offset 为 0）或非追加模式，应该替换为空列表
          if (!append || currentFilter.offset === 0) {
            setUserList([]);
          }

          // 没有更多数据了
          setHasMore(false);

          // 保持 offset 不变（仍为当前请求的 offset）
          offsetRef.current = currentFilter.offset;
        } else {
          setUserList((prev) => (append ? [...prev, ...resList] : resList));

          // 如果返回数量达到 limit，说明可能还有更多
          setHasMore(resList.length >= currentFilter.limit);

          // 更新记录当前的 offset 偏移量
          offsetRef.current = currentFilter.offset + resList.length;
        }
      } catch (error) {
        console.log("Load Users Error:", error);
        showToast("error", "获取成员失败", 3000);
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
    loadUsers({ ...filter, offset: 0, limit: newLimit }, false);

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
          userList.length > 0
        ) {
          console.debug("[Load More] triggering...", offsetRef.current);
          loadUsers({ ...filter, offset: offsetRef.current }, true);
        }
      },
      { threshold: 0.1 },
    );

    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [isLoading, hasMore, userList.length, filter, loadUsers]);

  // 搜索处理
  const handleSearchClick = () => {
    offsetRef.current = 0;
    setHasMore(true);
    loadUsers({ ...filter, offset: 0 }, false);
  };

  const handleReset = () => {
    const resetFilter: FilterOpt = {
      nickname: undefined,
      qq: undefined,
      isAdmin: undefined,
      isTranslator: undefined,
      isProofreader: undefined,
      isTypesetter: undefined,
      isRedrawer: undefined,
      isReviewer: undefined,
      isUploader: undefined,
      limit: filter.limit,
      offset: 0,
    };

    setFilter(resetFilter);

    offsetRef.current = 0;

    setHasMore(true);

    loadUsers(resetFilter, false);
  };

  // 职位切换处理器（只修改 filter，不触发即时搜索）
  const handleToggleTranslator = (checked: boolean) => {
    setFilter((p) => ({ ...p, isTranslator: checked ? true : undefined }));
  };

  const handleToggleProofreader = (checked: boolean) => {
    setFilter((p) => ({ ...p, isProofreader: checked ? true : undefined }));
  };

  const handleToggleTypesetter = (checked: boolean) => {
    setFilter((p) => ({ ...p, isTypesetter: checked ? true : undefined }));
  };

  const handleToggleRedrawer = (checked: boolean) => {
    setFilter((p) => ({ ...p, isRedrawer: checked ? true : undefined }));
  };

  const handleToggleReviewer = (checked: boolean) => {
    setFilter((p) => ({ ...p, isReviewer: checked ? true : undefined }));
  };

  const handleToggleUploader = (checked: boolean) => {
    setFilter((p) => ({ ...p, isUploader: checked ? true : undefined }));
  };

  const navigate = useNavigate();

  const handleNavigeteToInvitor = () => {
    console.debug("[Navigate] to /user-panel/invitor");

    navigate("/user-panel/invitor");
  };

  const currUser: UserInfo | null = useLoaderData();
  if (!currUser) {
    return <Navigate to="/login" replace />;
  }

  const handleUserCardClick = (userId: string) => {
    navigate(`/user-panel/editor/${userId}`);
  };

  return (
    <div className="flex h-full w-full flex-col px-3 py-2">
      {/** 筛选栏区域，整合搜索栏和职位筛选 */}
      <div className="flex flex-col rounded-lg bg-white">
        {/* 搜索栏 */}
        <div className="flex h-12 w-full flex-row items-center space-x-2 px-14">
          <IconInputRow
            icon={<Search />}
            className="flex-1"
            placeholder="输入昵称模糊搜索"
            value={filter.nickname ?? ""}
            onChange={(val) => setFilter((p) => ({ ...p, nickname: val }))}
          />
          <IconInputRow
            icon={<MessageCircle />}
            numeric
            className="flex-1"
            placeholder="输入完整 QQ 号搜索"
            value={filter.qq ?? ""}
            onChange={(val) => setFilter((p) => ({ ...p, qq: val }))}
          />
          <NatureButton onClick={handleSearchClick}>搜索</NatureButton>
          <NatureButton variant="rose" onClick={handleReset}>
            清除
          </NatureButton>
          {checkUserRoles(currUser, ["admin"]) && (
            <NatureButton variant="cloud" onClick={handleNavigeteToInvitor}>
              邀请
            </NatureButton>
          )}
        </div>

        {/** 职位选择区 */}
        <div
          className={cn(
            "mb-2 flex h-10 w-full flex-row",
            "items-center space-x-2",
            "px-16",
          )}
        >
          <NatureSwitchButton
            variant="cloud"
            checked={filter.isTranslator === true}
            onChange={handleToggleTranslator}
            className="flex-1"
          >
            翻译
          </NatureSwitchButton>

          <NatureSwitchButton
            variant="cloud"
            checked={filter.isProofreader === true}
            onChange={handleToggleProofreader}
            className="flex-1"
          >
            校对
          </NatureSwitchButton>

          <NatureSwitchButton
            variant="cloud"
            checked={filter.isTypesetter === true}
            onChange={handleToggleTypesetter}
            className="flex-1"
          >
            嵌字
          </NatureSwitchButton>

          <NatureSwitchButton
            variant="cloud"
            checked={filter.isRedrawer === true}
            onChange={handleToggleRedrawer}
            className="flex-1"
          >
            美工
          </NatureSwitchButton>

          <NatureSwitchButton
            variant="cloud"
            checked={filter.isReviewer === true}
            onChange={handleToggleReviewer}
            className="flex-1"
          >
            监修
          </NatureSwitchButton>

          <NatureSwitchButton
            variant="cloud"
            checked={filter.isUploader === true}
            onChange={handleToggleUploader}
            className="flex-1"
          >
            上传
          </NatureSwitchButton>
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
        <div className="grid grid-cols-[repeat(auto-fill,340px)] justify-center gap-4">
          {userList.map((user) => (
            <UserCard
              key={user.qq}
              user={user}
              onClick={() => handleUserCardClick(user.id)}
            />
          ))}
        </div>

        {/* 哨兵节点 */}
        <div ref={observerTarget} className="flex justify-center py-4">
          {isLoading ? (
            <LoadingDots />
          ) : !hasMore && userList.length > 0 ? (
            <span className="text-xs text-gray-400">没有更多了 O^O</span>
          ) : (
            <span className="text-xs text-gray-400">
              没有符合条件的成员 TvT
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
