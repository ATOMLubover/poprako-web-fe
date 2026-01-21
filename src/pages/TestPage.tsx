import cn from "classnames";
import LoadingDots from "@/components/common/LodingDots";
import { useEffect, useState } from "react";
import ComicBriefCard from "@/features/comic/components/ComicBriefCard";
import type { ComicBrief } from "@/features/comic/types/comic";

export default function TestPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [briefs, setBriefs] = useState<ComicBrief[]>([]);

  // 挂载时模拟请求，加载漫画简略信息列表（使用 mock 数据）
  useEffect(() => {
    const fetchData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 800));

      // 简单的 mock 数据，补齐 `ComicBrief` 要求的字段 `id` 与 `worksetId`
      const mockData: ComicBrief[] = [
        {
          id: "c1",
          worksetId: "ws1",
          worksetIndex: 1,
          index: 1,
          author: "张三一二三四五六七办酒",
          title: "初始冒险啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊",
          translatingCompletedAt: new Date(),
        },
        {
          id: "c2",
          worksetId: "ws1",
          worksetIndex: 1,
          index: 2,
          author: "李四",
          title: "第二章：迷雾",
        },
        {
          id: "c3",
          worksetId: "ws2",
          worksetIndex: 2,
          index: 1,
          author: "王五",
          title: "并行世界",
        },
      ];

      setBriefs(mockData);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent p-4",
      )}
    >
      {isLoading ? (
        <LoadingDots />
      ) : (
        // 渲染简略卡片的网格视图
        <div className="grid grid-cols-1 gap-4">
          {briefs.map((b) => (
            <ComicBriefCard key={`${b.worksetIndex}-${b.index}`} brief={b} />
          ))}
        </div>
      )}
    </div>
  );
}
