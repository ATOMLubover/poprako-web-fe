import cn from "classnames";
import { fetchComicBriefList } from "@/features/comic-list/api/comic";
import { useEffect, useState } from "react";
import LoadingDots from "@/components/common/LodingDots";
import type { ComicBrief } from "@/features/comic-list/types/comic";
import LoginCard from "@/features/login/components/LoginCard";

export default function TestPage() {
  const [briefList, setBriefList] = useState<ComicBrief[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 挂载时加载 漫画简略信息列表
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      const list = await fetchComicBriefList({
        limit: 5,
        offset: 0,
      });
      setBriefList(list);

      setIsLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      {isLoading ? <LoadingDots /> : <LoginCard />}
    </div>
  );
}
