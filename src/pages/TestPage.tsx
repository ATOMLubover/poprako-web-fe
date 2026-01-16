import cn from "classnames";
import LoadingDots from "@/components/common/LodingDots";
import { useAppStore } from "@/store/app";
import UserCard from "@/features/user-list/components/UserCard";
import { useEffect, useState } from "react";

export default function TestPage() {
  const getCurrUser = useAppStore((state) => state.getCurrUser);
  const [isLoading, setIsLoading] = useState(true);

  // 挂载时加载 漫画简略信息列表
  useEffect(() => {
    const fetchData = async () => {
      // setIsLoading(true);

      setIsLoading(false);
    };

    fetchData();
  }, []);

  const user = getCurrUser() || {
    id: "111",
    nickname: "未登录用户",
    qq: "123456789123",
    isAdmin: false,
    assignedTranslatorAt: new Date(),
    assignedProofreaderAt: new Date(),
    assignedTypesetterAt: new Date(),
    assignedRedrawerAt: new Date(),
    assignedReviewerAt: new Date(),
    assignedUploaderAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      {isLoading ? <LoadingDots /> : <UserCard user={user} />}
    </div>
  );
}
