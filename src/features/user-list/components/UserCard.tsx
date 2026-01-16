import type { UserInfo } from "@/types/user";
import cn from "classnames";
import mockImg from "../../../../mock/zipped_catbug.png";

type Props = {
  user: UserInfo;
};

export default function UserCard({ user }: Props) {
  // 左侧是头像区域，右侧是用户信息区域
  // 右侧从上到下依次为：用户名、角色标签、注册日期
  return (
    <div
      className={cn(
        "flex h-20 w-60",

        "items-center rounded-md border border-gray-200",
        "bg-white px-2 py-1 shadow-sm",
      )}
    >
      {/** 左侧 img 容器 */}
      <div>
        <img
          src={mockImg}
          className="h-full w-15 rounded-full object-cover"
        />
      </div>

      {/** 右侧用户信息容器 */}
      <div className="ml-4 flex flex-col justify-center">
        {/** 用户名 */}
        <span className={cn("text-sm font-semibold text-[#2e3c33]")}>
          {user.nickname}
        </span>
      </div>
    </div>
  );
}
