import { SidebarContainer, SidebarItem } from "@/components/common/Sidebar";
import AppLogoRow from "./AppLogoRow";
import { FOOTER_NAV, MAIN_NAV } from "../config/config";
import { useLocation, useNavigate } from "react-router-dom";

export default function AppNavSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab =
    MAIN_NAV.find((tab) => location.pathname.startsWith(tab.path))?.id ||
    FOOTER_NAV.id;

  return (
    <SidebarContainer
      // 插槽：Header
      header={<AppLogoRow title="PopRaKo" />}
      // 插槽：Footer
      footer={
        <SidebarItem
          icon={FOOTER_NAV.icon}
          label={FOOTER_NAV.label}
          isActive={activeTab === FOOTER_NAV.id}
          onClick={() => navigate(FOOTER_NAV.path)}
        />
      }
      className="shadow-sm hover:shadow-md"
    >
      <div className="flex flex-col justify-center gap-1">
        {/* 内容区域：遍历主 tabs */}
        {MAIN_NAV.map((item) => (
          <SidebarItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={activeTab === item.id}
            onClick={() => navigate(item.path)}
          />
        ))}
      </div>
    </SidebarContainer>
  );
}
