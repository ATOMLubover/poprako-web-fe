import IconInputRow from "@/components/common/IconInputRow";
import NatureButton from "@/components/common/NatureButton";
import NatureSwitchButton from "@/components/common/NatureSwitchButton";
import { useToast } from "@/components/common/NotificationToast";
import { patchUserInfo, patchUserRole } from "../api/userEditor";
import { checkUserRoles } from "@/utils/user";
import cn from "classnames";
import { MessageCircle, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useLoaderData, useNavigate, useParams } from "react-router-dom";
import type { UserInfo } from "@/types/user";
import type { PatchUserArgs } from "../types/userInvitor";
import type { PatchUserRoleArgs, Role } from "../types/userEditor";
import { useAppStore } from "@/store/app";

// 排除 admin，页面只展示六个可切换的职责键
type RoleKey = Exclude<Role, "admin">;

type RoleConfig = {
  key: RoleKey;
  label: string;
};

const TRANSLATOR_ROLE: RoleConfig = { key: "translator", label: "翻译" };
const PROOFREADER_ROLE: RoleConfig = { key: "proofreader", label: "校对" };
const TYPESETTER_ROLE: RoleConfig = { key: "typesetter", label: "嵌字" };
const REDRAWER_ROLE: RoleConfig = { key: "redrawer", label: "美工" };
const REVIEWER_ROLE: RoleConfig = { key: "reviewer", label: "监修" };
const UPLOADER_ROLE: RoleConfig = { key: "uploader", label: "上传" };

const ROLE_CONFIGS: RoleConfig[] = [
  TRANSLATOR_ROLE,
  PROOFREADER_ROLE,
  TYPESETTER_ROLE,
  REDRAWER_ROLE,
  REVIEWER_ROLE,
  UPLOADER_ROLE,
];

type RoleState = Partial<Record<RoleKey, boolean>>;

export default function UserEditor() {
  const { userId } = useParams<{ userId: string }>();

  const navigate = useNavigate();

  const { showToast } = useToast();

  const user: UserInfo = useLoaderData();
  const initialRoles: RoleState = {
    translator: Boolean(user.assignedTranslatorAt),
    proofreader: Boolean(user.assignedProofreaderAt),
    typesetter: Boolean(user.assignedTypesetterAt),
    redrawer: Boolean(user.assignedRedrawerAt),
    reviewer: Boolean(user.assignedReviewerAt),
    uploader: Boolean(user.assignedUploaderAt),
  };

  // `patchInfoArgs` 仅用于存放用户实际修改过的字段以及 `id`，初始不应包含未修改的字段
  const [patchInfoArgs, setPatchInfoArgs] = useState<PatchUserArgs>({
    id: userId ?? "",
  });

  const [roleSelection, setRoleSelection] = useState<RoleState>(initialRoles);

  const [baseRoles, setBaseRoles] = useState<RoleState>(initialRoles);

  const [baseInfo, setBaseInfo] = useState<{ nickname?: string; qq?: string }>({
    nickname: user.nickname,
    qq: user.qq,
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Initialize editor state from loader-provided user (guaranteed present)
    const initialRoles: RoleState = {
      translator: Boolean(user.assignedTranslatorAt),
      proofreader: Boolean(user.assignedProofreaderAt),
      typesetter: Boolean(user.assignedTypesetterAt),
      redrawer: Boolean(user.assignedRedrawerAt),
      reviewer: Boolean(user.assignedReviewerAt),
      uploader: Boolean(user.assignedUploaderAt),
    };

    setRoleSelection(initialRoles);
    setBaseRoles(initialRoles);

    setPatchInfoArgs({
      id: userId!,
    });

    setBaseInfo({ nickname: user.nickname, qq: user.qq });
  }, [userId, user]);

  // 检查 “正在编辑者” 是否为管理员
  const currUser = useAppStore((state) => state.currUser)!;

  const isAdmin = checkUserRoles(currUser, ["admin"]);

  const handleRoleChange = (role: RoleKey, checked: boolean) => {
    setRoleSelection((prev) => ({ ...prev, [role]: checked }));
  };

  const normalizeField = (value?: string | null) => value?.trim() ?? "";

  // 只要 patchInfoArgs 中有字段就说明用户有改动
  const infoChanged =
    patchInfoArgs.nickname !== undefined || patchInfoArgs.qq !== undefined;

  const roleChanged = ROLE_CONFIGS.some(
    ({ key }) => (roleSelection[key] ?? false) !== (baseRoles[key] ?? false),
  );

  const canSave = infoChanged || roleChanged;

  const buildRolePatchArgs = (): PatchUserRoleArgs => {
    const roles: PatchUserRoleArgs["roles"] = [];

    for (const { key } of ROLE_CONFIGS) {
      const next = roleSelection[key] ?? false;
      const base = baseRoles[key] ?? false;

      if (next !== base) {
        roles.push({ role: key, assigned: next });
      }
    }

    return { id: userId ?? "", roles };
  };

  const handleSave = async () => {
    if (!userId) {
      showToast("error", "缺少用户标识，无法更新信息", 2500);
      return;
    }

    // 重新计算变更：只看 patchInfoArgs 中是否存在字段（onChange 保证相同值时会删除字段）
    const infoChangedLocal =
      patchInfoArgs.nickname !== undefined || patchInfoArgs.qq !== undefined;

    const roleChangedLocal = ROLE_CONFIGS.some(
      ({ key }) => (roleSelection[key] ?? false) !== (baseRoles[key] ?? false),
    );

    if (!infoChangedLocal && !roleChangedLocal) {
      showToast("info", "未检测到任何变更", 2000);
      return;
    }

    const payload: PatchUserArgs = { id: userId };
    if (patchInfoArgs.nickname !== undefined) {
      payload.nickname = normalizeField(patchInfoArgs.nickname);
    }
    if (patchInfoArgs.qq !== undefined) {
      payload.qq = normalizeField(patchInfoArgs.qq);
    }

    setIsSaving(true);
    try {
      if (infoChangedLocal) {
        await patchUserInfo(payload);
        // 使用 payload 中已规范化的值更新 baseInfo（若某字段不存在于 payload 则保持原值）
        setBaseInfo({
          nickname: payload.nickname ?? baseInfo.nickname,
          qq: payload.qq ?? baseInfo.qq,
        });
        // 已应用的 patch 字段应当从 patchInfoArgs 中移除
        setPatchInfoArgs((prev) => {
          const copy = { ...prev } as PatchUserArgs;
          delete copy.nickname;
          delete copy.qq;
          return copy;
        });
        showToast("success", "基础信息已更新", 2000);
      }

      if (roleChangedLocal) {
        if (!isAdmin) {
          showToast("error", "只有管理员可以调整角色", 2500);
          return;
        }

        const roleArgs = buildRolePatchArgs();
        if (roleArgs.roles.length === 0) {
          showToast("info", "没有检测到角色变更", 2000);
        } else {
          await patchUserRole(roleArgs);
          setBaseRoles(roleSelection);
          showToast("success", "角色分配已更新", 2000);
        }
      }
    } catch (error) {
      console.error("保存用户信息失败:", error);
      showToast("error", "保存失败，请稍后重试：" + error, 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    navigate("/user-panel");
  };

  const roleGrid = (
    <div className={cn("mt-3 grid grid-cols-2 gap-3")}>
      {ROLE_CONFIGS.map(({ key, label }) => (
        <NatureSwitchButton
          key={key}
          variant="cloud"
          minWidth={7}
          checked={roleSelection[key] ?? false}
          onChange={(v) => handleRoleChange(key, v)}
          disabled={!isAdmin || isSaving}
        >
          {label}
        </NatureSwitchButton>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col",
        "items-center justify-center",
        "rounded-lg shadow-md",
      )}
    >
      {/** 卡片形式的主容器 */}
      <div
        className={cn(
          "flex w-fit flex-col",
          "rounded-lg border-2 border-gray-200 bg-white p-6 shadow-lg",
        )}
      >
        <div className="mb-2 text-center text-xl font-bold text-gray-900">
          编辑成员信息
        </div>

        {/** 上部的信息区域 */}
        <div className="flex h-auto w-full flex-row">
          {/** 左侧显示基本信息 */}
          <div className="flex h-auto w-60 flex-col">
            {/** 基本信息区域 */}
            <div className={cn("flex w-full flex-col space-y-3")}>
              <IconInputRow
                icon={<MessageCircle />}
                numeric
                placeholder="请输入新 QQ"
                value={patchInfoArgs.qq ?? baseInfo.qq ?? ""}
                onChange={(v) =>
                  setPatchInfoArgs((prev) => {
                    const copy = { ...prev } as PatchUserArgs;
                    const normalized = normalizeField(v);
                    const baseNormalized = normalizeField(baseInfo.qq);
                    if (normalized === baseNormalized) {
                      delete copy.qq;
                    } else {
                      copy.qq = v;
                    }
                    return copy;
                  })
                }
              />
              <IconInputRow
                icon={<User size={16} />}
                placeholder="请输入新昵称"
                value={patchInfoArgs.nickname ?? baseInfo.nickname ?? ""}
                onChange={(v) =>
                  setPatchInfoArgs((prev) => {
                    const copy = { ...prev } as PatchUserArgs;
                    const normalized = normalizeField(v);
                    const baseNormalized = normalizeField(baseInfo.nickname);
                    if (normalized === baseNormalized) {
                      delete copy.nickname;
                    } else {
                      copy.nickname = v;
                    }
                    return copy;
                  })
                }
              />
            </div>

            <div className="flex flex-1 flex-col">{roleGrid}</div>
          </div>
        </div>

        {/** 按钮区域 */}
        <div className="mt-2 flex items-center justify-center space-x-2 pt-2">
          <NatureButton variant="cloud" onClick={handleBack}>
            返回
          </NatureButton>
          <NatureButton onClick={handleSave} disabled={isSaving || !canSave}>
            {isSaving ? "保存中..." : "保存更改"}
          </NatureButton>
        </div>
      </div>
    </div>
  );
}
