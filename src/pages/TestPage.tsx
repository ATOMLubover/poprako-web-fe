import cn from "classnames";
import ComicExpand from "@/features/comic/components/business/ComicExpand";
import type { ComicInfo, ComicAsgnInfo } from "@/features/comic/types/comic";

export default function TestPage() {
  // Mock 数据
  const mockComicInfo: ComicInfo = {
    id: "c1",
    title: "测试漫画标题",
    author: "测试作者",
    worksetId: "ws1",
    worksetIndex: 1,
    index: 1,
    creatorId: "creator1",
    creatorNickname: "创建者昵称",
    pageCount: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAssignments: ComicAsgnInfo[] = [
    {
      id: "a1",
      comicId: "c1",
      assigneeId: "u1",
      assigneeNickname: "张三",
      isTranslator: true,
      isProofreader: false,
      isTypesetter: false,
      isRedrawer: false,
      isReviewer: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "a2",
      comicId: "c1",
      assigneeId: "u2",
      assigneeNickname: "李四",
      isTranslator: false,
      isProofreader: true,
      isTypesetter: false,
      isRedrawer: false,
      isReviewer: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "a3",
      comicId: "c1",
      assigneeId: "u3",
      assigneeNickname: "王五",
      isTranslator: false,
      isProofreader: false,
      isTypesetter: true,
      isRedrawer: false,
      isReviewer: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-gray-100 p-4",
      )}
    >
      <ComicExpand comicInfo={mockComicInfo} assignments={mockAssignments} />
    </div>
  );
}
