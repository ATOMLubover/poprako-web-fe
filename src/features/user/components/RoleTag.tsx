import type { UserRole } from "@/utils/user";
import { ROLE_STYLES } from "../const/userRole";
import NatureTag from "@/components/common/NatureTag";

type Props = {
  /** 角色分工 */
  role: UserRole;
};

export default function RoleTag({ role }: Props) {
  let roleText;
  switch (role) {
    case "admin":
      roleText = "管理";
      break;
    case "translator":
      roleText = "翻译";
      break;
    case "proofreader":
      roleText = "校对";
      break;
    case "typesetter":
      roleText = "嵌字";
      break;
    case "redrawer":
      roleText = "美工";
      break;
    case "reviewer":
      roleText = "监修";
      break;
    case "uploader":
      roleText = "上传";
      break;
  }

  const roleStyles = ROLE_STYLES[role]!;

  return <NatureTag content={roleText} className={roleStyles} />;
}
