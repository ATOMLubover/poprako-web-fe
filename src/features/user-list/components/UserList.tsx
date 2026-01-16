import cn from "classnames";
import { useCallback, useEffect, useState } from "react";
import type { FilterOpt } from "../types";
import IconInputRow from "@/components/common/IconInputRow";
import { Search } from "lucide-react";
import NatureButton from "@/components/common/NatureButton";
import { useToast } from "@/components/common/NotificationToast";
import { fetchUsers } from "../api";
import type { UserInfo } from "@/types/user";
import PageFooter from "@/components/common/PageFooter";
import LoadingDots from "@/components/common/LodingDots";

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

  // 显示错误
  const { showToast } = useToast();

  const doSearch = useCallback(
    async (filter: FilterOpt) => {
      // 清空当前列表
      setUserList([]);

      setIsLoading(true);

      try {
        // 调用后端 API 获取用户列表
        const res = await fetchUsers(filter);

        setUserList(res);
      } catch (error) {
        console.error("Failed to fetch user list:", error);

        // 再次抛出，因为这不一定是网络错误
        // 需要上级上下文自己来判断
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [showToast],
  );

  const handleSearchClick = async () => {
    setFilter((prevFilter) => ({
      ...prevFilter,
      offset: 0,
    }));

    try {
      await doSearch(filter);
    } catch (error) {
      showToast("error", "搜索用户失败，请稍后重试。", 3000);

      console.error("Search users failed:", error);
    }
  };

  const handlePageDown = () => {
    const currIndex = Math.floor(filter.offset / filter.limit);
    const newIndex = currIndex + 1;

    setFilter((prevFilter) => ({
      ...prevFilter,
      offset: newIndex * prevFilter.limit,
    }));

    try {
      doSearch(filter);
    } catch (error) {
      showToast("error", "无法再翻到下一页", 3000);

      console.error("Page down failed:", error);
    }
  };

  const handlePageUp = () => {
    const currIndex = Math.floor(filter.offset / filter.limit);
    const newIndex = Math.max(0, currIndex - 1);

    setFilter((prevFilter) => ({
      ...prevFilter,
      offset: newIndex * prevFilter.limit,
    }));

    try {
      doSearch(filter);
    } catch (error) {
      showToast("error", "无法再翻到上一页", 3000);

      console.error("Page up failed:", error);
    }
  };

  const handleReset = () => {
    setFilter({
      offset: 0,
      limit: 10,
    });

    doSearch(filter);
  };

  // 首先，第一行是：input | 搜索按钮 | 清除按钮
  // 其次，下面是用户列表的展示网格
  // 最后，底层是 footer 部分的居中：上一页 | 页码 | 下一页
  return (
    <div className="flex h-full w-full flex-col justify-center px-3 py-2">
      {/** 搜索栏 */}
      <div
        className={cn(
          "mb-4 flex max-h-12 w-full flex-row items-center space-x-2",
        )}
      >
        {/** 输入框 */}
        <IconInputRow icon={<Search />} className="flex-1" />
        {/** 搜索按钮和撤销按钮 */}
        <NatureButton
          onClick={handleSearchClick}
          fontSize={0.8}
          className="max-w-15 flex-1"
        >
          搜索
        </NatureButton>
        <NatureButton
          onClick={handleReset}
          fontSize={0.8}
          className="max-w-15 flex-1"
        >
          清除
        </NatureButton>
      </div>

      <div
        className={cn(
          isLoading ? "flex flex-1 items-center justify-center" : "",
        )}
      >
        {isLoading ? <LoadingDots /> : null}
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
