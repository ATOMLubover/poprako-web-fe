import { Outlet } from "react-router-dom";
import cn from "classnames";

export default function UserPanelPage() {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      <Outlet />
    </div>
  );
}
