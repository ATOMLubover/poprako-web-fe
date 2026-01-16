import type { UserInfo } from "@/types/user";
import cn from "classnames";
import mockImg from "../../../../mock/zipped_catbug.png";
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
  // 左侧是头像区域，右侧是用户信息区域
  // 右侧从上到下依次为：用户名、角色标签、注册日期
  return (
    <div
      className={cn(
        "flex h-26 w-64 px-2 py-1",
        "items-center rounded-md border border-gray-200",
        "bg-white shadow-sm",

        "transition-all duration-400",
        "hover:bg-[#f6fff7] hover:shadow-md",
        "hover:cursor-pointer hover:border-emerald-300 hover:ease-in-out",
        "group",
      )}
      onClick={onClick}
    >
      {/** 左侧 img 容器 */}
      <div className="shrink-0">
        <img
          src={mockImg}
          className={cn(
            "h-22 w-20 shrink-0 rounded-full object-cover",
            "transition-transform duration-300 ease-in-out group-hover:scale-103",
          )}
        />
      </div>

      {/** 中间分割线 */}
      <hr className="mx-3 h-16 w-px bg-gray-300" />

      {/** 右侧用户信息容器 */}
      <div className="ml-1 flex w-full flex-col justify-center">
        {/** 用户名 */}
        <span className={cn("text-sm font-semibold text-[#2e3c33]")}>
          {user.nickname}
        </span>

        {/** 分工标签容器 */}
        <div className="my-1 flex flex-wrap gap-1">
          {getRoles(user).map((role) => (
            <RoleTag role={role} />
          ))}
        </div>

        {/** 注册日期 */}
        <div className="text-right text-[10px] text-gray-500">
          {formatDate(user.createdAt)}
        </div>
      </div>
    </div>
  );
}
