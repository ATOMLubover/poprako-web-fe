import cn from "classnames";
import { AppNavSidebar } from "@/features/navgation";
import { Outlet } from "react-router-dom";

export default function RootLayout() {
  return (
    <div className="relative flex min-h-screen w-full flex-row bg-[#f6f6f6]">
      {/* 业务侧边栏 (Features) */}
      <AppNavSidebar />

      {/* 主内容区域 (Layout) */}
      <main
        className={cn(
          "flex h-screen flex-1 flex-col overflow-hidden",
          // 布局：预留侧边栏宽度（多了 0.25 rem 间距）
          "ml-15",
          // 交互：Peer Hover Effect (由 SidebarContainer 的 peer 类触发)
          "peer-hover:brightness-95 peer-hover:grayscale-40 peer-hover:saturate-95",
          "transition-[filter] duration-420 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        )}
      >
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
