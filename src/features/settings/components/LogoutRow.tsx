import { removeAuthToken } from "@/utils/authStore";
import SettingRow from "./SettingRow";
import { useAppStore } from "@/store/app";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function LogoutRow() {
  const navigate = useNavigate();

  const removeToken = useAppStore((state) => state.removeToken);
  const removeCurrUser = useAppStore((state) => state.removeCurrUser);

  const handleLogout = () => {
    removeAuthToken();

    removeToken();
    removeCurrUser();

    navigate("/login");
  };

  return <SettingRow icon={LogOut} title="退出登录" onClick={handleLogout} />;
}
