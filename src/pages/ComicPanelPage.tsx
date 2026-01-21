import { Outlet } from "react-router-dom";
import cn from "classnames";

export default function ComicPanelPage() {
  return (
    <div className={cn("h-full w-full", "bg-transparent")}>
      <Outlet />
    </div>
  );
}
