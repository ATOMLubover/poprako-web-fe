import { useCallback, useEffect, useRef, useState } from "react";
import type { FilterOpt } from "../types/userList";
import IconInputRow from "@/components/common/IconInputRow";
import { ChevronLeft, ChevronRight, MessageCircle, Search } from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchUsers } from "../api/user";
import type { UserInfo } from "@/types/user";
import LoadingDots from "@/components/common/LodingDots";
import UserCard from "./UserCard";
import cn from "classnames";

export default function UserList() {
  const [isLoading, setIsLoading] = useState(true);

  // 用户列表数据
  const [userList, setUserList] = useState<UserInfo[]>([]);

  // 搜索用户的选项
  // 将 offset 和 limit 视为分页参数的基准
  const [filter, setFilter] = useState<FilterOpt>({
    offset: 0,
    limit: 5,
  });

  // 翻页用的响应式数据
  const [disablePageUp, setDisablePageUp] = useState(true);
  const [disablePageDown, setDisablePageDown] = useState(false);

  // list 部分引用
  const containerRef = useRef<HTMLDivElement>(null);

  // 显示错误
  const { showToast } = useToast();

  // 计算当前物理布局能放下多少个完整卡片
  const calcCapacity = useCallback(() => {
    if (!containerRef.current) {
      console.debug("[calcCapacity] containerRef.current not exist");
      return;
    }

    const { clientWidth, clientHeight } = containerRef.current;

    const cardW = 200;
    const cardH = 112;
    const gap = 4; // gap-1

    // 计算列数和行数，并使用 Math.floor 确保只统计完整的卡片
    const cols = Math.floor((clientWidth + gap) / (cardW + gap));
    const rows = Math.floor((clientHeight + gap) / (cardH + gap));

    const newLimit = Math.max(cols * rows, 1);

    console.debug("[calcCapacity]", {
      clientWidth,
      clientHeight,
      cardW,
      cardH,
      gap,
      cols,
      rows,
      newLimit,
    });

    setFilter((prev) => ({
      ...prev,
      limit: newLimit,
    }));
  }, []);

  // 使用 ResizeObserver 监听容器变化
  useEffect(() => {
    calcCapacity();

    const observer = new ResizeObserver(() => {
      calcCapacity();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [calcCapacity]);

  const doSearch = useCallback(
    async (currentFilter: FilterOpt) => {
      // 只有 limit 有效时才请求
      if (currentFilter.limit <= 0) {
        return;
      }

      setIsLoading(true);

      const tryOpt = { ...currentFilter, limit: currentFilter.limit + 1 };

      try {
        // 调用后端 API 获取用户列表
        const resList = await fetchUsers(tryOpt);
        if (resList.length === 0) {
          // 当用户数量不足时，不进行替换
          showToast("info", "没有更多成员信息了", 2000);

          setDisablePageDown(true);

          return;
        }

        // 如果有不同的用户列表，进行替换
        setUserList(resList.slice(0, currentFilter.limit));

        // 尝试确定是否可以翻页
        setDisablePageDown(resList.length < currentFilter.limit);
        setDisablePageUp(currentFilter.offset <= 0);
      } catch (error) {
        console.error("Failed to fetch user list:", error);

        showToast("error", "获取成员信息失败，请稍后再试。", 3000);
      } finally {
        setIsLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    console.debug("[init doSearch]", {
      filter,
      "filter.limit": filter.limit,
    });

    doSearch(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 交互处理
  const handleSearchClick = () => {
    const newFilter = { ...filter, offset: 0 };

    setFilter(newFilter);

    doSearch(newFilter);
  };

  const handlePageDown = () => {
    const newFilter = {
      ...filter,
      offset: filter.offset + filter.limit,
    };

    setFilter(newFilter);

    doSearch(newFilter);
  };

  const handlePageUp = () => {
    const newFilter = {
      ...filter,
      offset: Math.max(0, filter.offset - filter.limit),
    };

    setFilter(newFilter);

    doSearch(newFilter);
  };

  const handleReset = () => {
    // 保持当前的 limit，只重置查询条件
    setFilter((prev) => ({
      ...prev,
      nickname: undefined,
      qq: undefined,
      isAdmin: undefined,
      isTranslator: undefined,
      isProofreader: undefined,
      isTypesetter: undefined,
      isRedrawer: undefined,
      isReviewer: undefined,
      isUploader: undefined,
      offset: 0,
    }));
  };

  const handleNicknameChange = (newText: string) => {
    setFilter((prev) => ({
      ...prev,
      nickname: newText,
    }));
  };

  const handleQQChange = (newText: string) => {
    setFilter((prev) => ({
      ...prev,
      qq: newText,
    }));
  };

  // 首先，第一行是：input | 搜索按钮 | 清除按钮
  // 其次，下面是用户列表的展示网格
  // 最后，底层是 footer 部分的居中：上一页 | 页码 | 下一页
  return (
    <div className="flex h-full w-full flex-col px-3 py-2">
      {/** 搜索栏 */}
      <div className="mb-4 flex h-16 w-full flex-row items-center space-x-2">
        {/** 昵称输入框 */}
        <IconInputRow
          icon={<Search />}
          className="flex-1"
          placeholder="输入昵称模糊搜索"
          onChange={handleNicknameChange}
        />
        {/** 昵称输入框 */}
        <IconInputRow
          icon={<MessageCircle />}
          className="flex-1"
          placeholder="输入完整 QQ 号搜索"
          onChange={handleQQChange}
        />

        {/** 搜索按钮和撤销按钮 */}
        <NatureButton
          onClick={handleSearchClick}
          fontSize={0.8}
          className="max-w-15 flex-1"
        >
          搜索
        </NatureButton>
        <NatureButton
          variant="rose"
          onClick={handleReset}
          fontSize={0.8}
          className="max-w-15 flex-1"
        >
          清除
        </NatureButton>
      </div>

      {/** 用户列表 */}
      <div
        ref={containerRef}
        className={cn(
          "relative flex-1 overflow-hidden rounded-xl",
          "border border-gray-200 bg-white p-4 shadow-sm",
        )}
      >
        {isLoading ? (
          <div className="flex h-full w-full items-center justify-center">
            <LoadingDots />
          </div>
        ) : userList.length > 0 ? (
          <div
            className={cn(
              "grid grid-cols-[repeat(auto-fill,minmax(256px,1fr))]",
              "items-start justify-items-center gap-1",
            )}
            style={{
              overflow: "hidden",
            }}
          >
            {userList.map((user, idx) => (
              <UserCard key={idx} user={user} />
            ))}
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-lg text-gray-400">
            未找到相关成员
          </div>
        )}
      </div>

      {/* 底部翻页：流式翻页 */}
      <div className="mt-4 flex items-center justify-center gap-8">
        <NatureButton
          variant="cloud"
          onClick={handlePageUp}
          isDisabled={disablePageUp || isLoading}
          className="group flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-emerald-600 disabled:opacity-30 disabled:hover:text-gray-500"
        >
          <ChevronLeft
            size={18}
            className="transition-transform group-hover:-translate-x-0.5"
          />
        </NatureButton>

        <div className="h-4 w-px bg-gray-200" />

        <NatureButton
          variant="cloud"
          onClick={handlePageDown}
          isDisabled={disablePageDown || isLoading}
          className="group flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-emerald-600 disabled:opacity-30 disabled:hover:text-gray-500"
        >
          <ChevronRight
            size={18}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </NatureButton>
      </div>
    </div>
  );
}
