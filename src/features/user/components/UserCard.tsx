import type { UserInfo } from "@/types/user";
import cn from "classnames";
import RoleTag from "./RoleTag";
import { getRoles } from "@/utils/user";
import { formatDate } from "@/utils/date";

type Props = {
  /** 用户信息 */
  user: UserInfo;
  /** 点击回调 */
  onClick?: () => void;
};

export default function UserCard({ user, onClick }: Props) {
  const roles = getRoles(user);

  // 从上到下依次为：用户名、角色标签、注册日期
  return (
    <div
      className={cn(
        "group relative flex h-[80px] w-[320px] flex-col justify-between overflow-hidden rounded-lg",
        "box-border border-2 border-gray-200 bg-white px-4 py-3",
        "cursor-pointer",
        "hover:-translate-y-0.5 hover:border-gray-400/50 hover:shadow-md",
        "transition-duration-400 transition-all",
        "active:bg-gray-100",
      )}
      onClick={onClick}
    >
      {/* 顶部：用户名与日期 */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="truncate text-[15px] font-bold text-gray-900">
          {user.nickname || "未知用户"}
        </h3>
        <span className="shrink-0 text-[10px] font-medium text-gray-400">
          {user.lastAssignedAt
            ? "上次接活：" + formatDate(user.lastAssignedAt)
            : "未参与过接活"}
        </span>
      </div>

      {/* 底部：角色列表 */}
      <div className="mt-auto flex flex-wrap gap-1.5">
        {roles.length > 0 ? (
          roles.map((role, idx) => {
            if (role === "admin") {
              return null;
            }

            return <RoleTag key={`${role}-${idx}`} role={role} />;
          })
        ) : (
          <span className="text-[11px] text-gray-400">暂无分工</span>
        )}
      </div>
    </div>
  );
}
