import IconInputRow from "@/components/common/IconInputRow";
import NatureButton from "@/components/common/NatureButton";
import NatureTag from "@/components/common/NatureTag";
import cn from "classnames";
import NatureSwitchButton from "@/components/common/NatureSwitchButton";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchInvitationCode, fetchInvitations } from "../api/userInvitor";
import { useToast } from "@/components/common/NotificationToast";
import type {
  InvitationInfo,
  CreateInvitationArgs,
} from "../types/userInvitor";

export default function UserInvitor() {
  const { showToast } = useToast();

  const [invitationList, setInvitationList] = useState<InvitationInfo[]>([]);

  const loadInvitations = async () => {
    try {
      const invitations = await fetchInvitations();

      setInvitationList(invitations);
    } catch (error) {
      console.error("加载邀请列表失败:", error);

      showToast("error", "加载邀请列表失败，请稍后重试：" + error, 3000);
    }
  };

  useEffect(() => {
    loadInvitations();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [inviteArgs, setInviteArgs] = useState<CreateInvitationArgs>({
    inviteeQQ: "",
  });

  // Role setters: update `inviteArgs` directly so final args contain roles
  const setAssignTranslator = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignTranslator: v }));
    setInvCode("");
  };

  const setAssignProofreader = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignProofreader: v }));
    setInvCode("");
  };

  const setAssignTypesetter = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignTypesetter: v }));
    setInvCode("");
  };

  const setAssignRedrawer = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignRedrawer: v }));
    setInvCode("");
  };

  const setAssignReviewer = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignReviewer: v }));
    setInvCode("");
  };

  const setAssignUploader = (v: boolean) => {
    setInviteArgs((prev) => ({ ...prev, assignUploader: v }));
    setInvCode("");
  };

  const [invCode, setInvCode] = useState<string>("");

  const handleInviteeQQChange = (value: string) => {
    setInviteArgs((prev) => ({
      ...prev,
      inviteeQQ: value,
    }));

    // 清空之前的邀请码
    setInvCode("");
  };

  const [isInviting, setIsInviting] = useState<boolean>(false);

  const checkInviteArgsValid = (): boolean => {
    // 简单验证：QQ 不能为空且为数字
    const qq = inviteArgs.inviteeQQ.trim();

    if (qq === "" || !/^\d+$/.test(qq)) {
      return false;
    }

    // 职位不能全部为空
    if (
      !inviteArgs.assignTranslator &&
      !inviteArgs.assignProofreader &&
      !inviteArgs.assignTypesetter &&
      !inviteArgs.assignRedrawer &&
      !inviteArgs.assignReviewer &&
      !inviteArgs.assignUploader
    ) {
      return false;
    }

    return true;
  };

  const handleInvite = async () => {
    if (!checkInviteArgsValid()) {
      showToast("error", "邀请参数不合法，请检查后重试", 3000);
      return;
    }

    setIsInviting(true);

    try {
      // 调用邀请接口
      const reply = await fetchInvitationCode(inviteArgs);

      // 设置邀请码
      setInvCode(reply.invitationCode);

      // 然后刷新邀请列表
      await loadInvitations();
    } catch (error) {
      console.error("邀请失败:", error);

      showToast("error", "邀请失败，请稍后重试：" + error, 3000);
    } finally {
      setIsInviting(false);
    }

    // 成功提示
    showToast("success", "邀请成功，邀请码已生成", 2000);

    // 清空所有的参数
    setInviteArgs({ inviteeQQ: "" });
  };

  const navigate = useNavigate();

  const handleReturn = () => {
    // 直接返回 user-panel 页面
    navigate("/user-panel");
  };

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col",
        "rounded-lg shadow-md",
        "items-center justify-center",
      )}
    >
      {/** 以卡片形式展示 */}
      <div
        className={cn(
          "rounded-lg border-2 border-gray-200 bg-white p-6 shadow-lg",
          "flex flex-col",
        )}
      >
        {/** 横向容器，左侧为创建部分，右侧为现有邀请列表（仅 pending） */}
        <div className={cn("flex flex-row", "h-80 space-x-6")}>
          {/** 左侧：创建邀请部分 */}
          <div className={cn("flex w-50 flex-col", "items-center space-y-3")}>
            {/** 标题 */}
            <div className={cn("mb-4", "text-center text-xl font-bold")}>
              邀请新成员
            </div>

            {/** 待邀请成员 QQ */}
            <IconInputRow
              icon={<MessageCircle />}
              numeric
              placeholder="请输入待邀请成员的 QQ 号"
              value={inviteArgs.inviteeQQ}
              onChange={handleInviteeQQChange}
            />

            {/** 六种可分的职位，分为三行两列 */}
            <div className={cn("grid w-full grid-cols-2 gap-x-4 gap-y-2")}>
              <NatureSwitchButton
                checked={!!inviteArgs.assignTranslator}
                onChange={(v) => setAssignTranslator(v)}
                variant="cloud"
                minWidth={6}
              >
                翻译
              </NatureSwitchButton>

              <NatureSwitchButton
                checked={!!inviteArgs.assignProofreader}
                onChange={(v) => setAssignProofreader(v)}
                variant="cloud"
                minWidth={6}
              >
                校对
              </NatureSwitchButton>

              <NatureSwitchButton
                checked={!!inviteArgs.assignTypesetter}
                onChange={(v) => setAssignTypesetter(v)}
                variant="cloud"
                minWidth={6}
              >
                嵌字
              </NatureSwitchButton>

              <NatureSwitchButton
                checked={!!inviteArgs.assignRedrawer}
                onChange={(v) => setAssignRedrawer(v)}
                variant="cloud"
                minWidth={6}
              >
                美工
              </NatureSwitchButton>

              <NatureSwitchButton
                checked={!!inviteArgs.assignReviewer}
                onChange={(v) => setAssignReviewer(v)}
                variant="cloud"
                minWidth={6}
              >
                监修
              </NatureSwitchButton>

              <NatureSwitchButton
                checked={!!inviteArgs.assignUploader}
                onChange={(v) => setAssignUploader(v)}
                variant="cloud"
                minWidth={6}
              >
                上传
              </NatureSwitchButton>
            </div>

            {/** 邀请码生成成功后，将会予以显示 */}
            <span
              className={cn(
                "mx-1 my-0.5 rounded-lg bg-blue-100/50 px-2 py-1",
                "text-center text-sm",
                invCode ? "text-blue-800" : "text-gray-500",
              )}
            >
              {invCode ? `邀请码：${invCode}` : "还没有生成邀请码哦 O^O"}
            </span>
            {/** 返回 + 邀请按钮 */}
            <div
              className={cn(
                "mt-auto",
                "flex flex-row items-center justify-center",
                "space-x-2",
              )}
            >
              <NatureButton variant="cloud" onClick={handleReturn}>
                返回
              </NatureButton>

              <NatureButton
                onClick={handleInvite}
                disabled={isInviting || inviteArgs.inviteeQQ.trim() === ""}
              >
                {isInviting ? "邀请中..." : "邀请"}
              </NatureButton>
            </div>
          </div>

          {/** 竖向分割线 */}
          <div className={cn("mx-4", "border-l-2 border-gray-200")} />

          {/** 右侧：现有邀请列表（仅展示 inviteeQQ 与各职位） */}
          <div className={cn("h-full w-80", "flex flex-col")}>
            <div className={cn("mb-2", "text-center text-sm font-semibold")}>
              未接受的请求
            </div>

            <div
              className={cn(
                "flex flex-col",
                "space-y-2",
                "h-full overflow-auto",
                "rounded-md bg-gray-50 p-3",
              )}
            >
              {invitationList.filter((it) => it.pending).length === 0 && (
                <div className={cn("text-center text-sm text-gray-500")}>
                  暂无待处理邀请
                </div>
              )}

              {invitationList
                .filter((it) => it.pending)
                .map((inv) => (
                  <div
                    key={`${inv.inviteeQQ}_${inv.createdAt?.toString()}`}
                    className={cn(
                      "rounded-md",
                      "border border-gray-200",
                      "bg-white px-3 py-2",
                      "flex items-center justify-between",
                    )}
                  >
                    <div
                      className={cn(
                        "text-sm font-medium text-gray-800",
                        "truncate",
                      )}
                    >
                      {inv.inviteeQQ}
                    </div>

                    <div
                      className={cn(
                        "ml-4",
                        "flex flex-row items-center space-x-1",
                      )}
                    >
                      {inv.assignTranslator && <NatureTag content="翻译" />}
                      {inv.assignProofreader && <NatureTag content="校对" />}
                      {inv.assignTypesetter && <NatureTag content="嵌字" />}
                      {inv.assignRedrawer && <NatureTag content="美工" />}
                      {inv.assignReviewer && <NatureTag content="监修" />}
                      {inv.assignUploader && <NatureTag content="上传" />}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
