import cn from "classnames";
import { useCallback, useEffect, useState } from "react";
import type { FilterOpt } from "../types/userList";
import IconInputRow from "@/components/common/IconInputRow";
import { MessageCircle, Search } from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchUsers } from "../api/user";
import type { UserInfo } from "@/types/user";
import PageFooter from "@/components/common/PageFooter";
import LoadingDots from "@/components/common/LodingDots";
import UserCard from "./UserCard";

export default function UserList() {
  // 在 fetch 后端时，显示为加载中
  const [isLoading, setIsLoading] = useState(true);

  // 用户列表数据
  const [userList, setUserList] = useState<UserInfo[]>([]);

  // 搜索用户的选项
  // 将 offset 和 limit 视为分页参数的基准
  const [filter, setFilter] = useState<FilterOpt>({
    offset: 0,
    limit: 10,
  });
  // 实际应用的选项
  const [activeFilter, setActiveFilter] = useState<FilterOpt>(filter);

  // 显示错误
  const { showToast } = useToast();

  const doSearch = useCallback(
    async (filter: FilterOpt) => {
      // 清空当前列表
      setUserList([]);

      setIsLoading(true);

      try {
        // 调用后端 API 获取用户列表
        fetchUsers(filter).then((resList) => {
          if (resList.length === 0) {
            // 当用户数量不足时，不进行替换
            showToast("info", "没有更多成员信息了", 2000);

            return;
          }

          // 如果有不同的用户列表，进行替换
          setUserList(resList);
        });
      } catch (error) {
        console.error("Failed to fetch user list:", error);

        showToast("error", "获取成员信息失败，请稍后再试。", 3000);
      } finally {
        setIsLoading(false);
      }
    },
    [showToast],
  );

  // 初始化时，进行一次搜索
  useEffect(() => {
    doSearch(activeFilter);
  }, [activeFilter, doSearch]);

  const handleSearchClick = async () => {
    setActiveFilter({
      ...filter,
      offset: 0,
    });
  };

  const handlePageDown = () => {
    const currIndex = Math.floor(filter.offset / filter.limit);
    const newIndex = currIndex + 1;

    setActiveFilter({
      ...filter,
      offset: newIndex * filter.limit,
    });
  };

  const handlePageUp = () => {
    const currIndex = Math.floor(filter.offset / filter.limit);
    const newIndex = Math.max(0, currIndex - 1);

    setActiveFilter({
      ...filter,
      offset: newIndex * filter.offset,
    });
  };

  const handleReset = () => {
    setActiveFilter({
      offset: 0,
      limit: 10,
    });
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
    <div className="flex h-full w-full flex-col justify-center px-3 py-2">
      {/** 搜索栏 */}
      <div
        className={cn("mb-4 flex h-16 w-full flex-row items-center space-x-2")}
      >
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

      {/** 在加载时居中 loading dots，否则则是居中 h-full */}
      <div
        className={cn(
          isLoading ? "flex flex-1 items-center justify-center" : "flex-wrap",
          "h-full w-full p-2",
        )}
      >
        {isLoading ? (
          <LoadingDots />
        ) : (
          userList.map((userInfo) => {
            return <UserCard user={userInfo} />;
          })
        )}
      </div>

      {/** 页码显示区 */}
      <PageFooter
        onPageDown={handlePageDown}
        onPageUp={handlePageUp}
        currIndex={Math.floor(filter.offset / filter.limit) + 1}
      />
    </div>
  );
}
