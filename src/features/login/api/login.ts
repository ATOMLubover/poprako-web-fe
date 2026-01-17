import httpClient from "@/utils/httpClient";
import type { LoginArgs } from "../types/login";
import type { UserInfo } from "@/types/user";
import type { RawUserInfo } from "@/types/api-raw/user";
import type { RawLoginArgs, RawLoginReply } from "../types/raw/login";

export const loginUser = async (args: LoginArgs) => {
  const rawArgs: RawLoginArgs = {
    qq: args.qq,
    password: args.password,
    nickname: args.nickname,
    invitation_code: args.invitationCode,
  };

  const reply: RawLoginReply = await httpClient.post("/login", {
    method: "POST",
    body: JSON.stringify(rawArgs),
  });

  return reply.token;
};

export const fetchCurrUser = async () => {
  const userInfo: RawUserInfo = await httpClient.get("/users/me", {
    method: "GET",
  });

  return {
    id: userInfo.id,
    qq: userInfo.qq,
    nickname: userInfo.nickname,
    isAdmin: userInfo.is_admin,

    assignedTranslatorAt: userInfo.assigned_translator_at
      ? new Date(userInfo.assigned_translator_at)
      : undefined,
    assignedProofreaderAt: userInfo.assigned_proofreader_at
      ? new Date(userInfo.assigned_proofreader_at)
      : undefined,
    assignedTypesetterAt: userInfo.assigned_typesetter_at
      ? new Date(userInfo.assigned_typesetter_at)
      : undefined,
    assignedRedrawerAt: userInfo.assigned_redrawer_at
      ? new Date(userInfo.assigned_redrawer_at)
      : undefined,
    assignedReviewerAt: userInfo.assigned_reviewer_at
      ? new Date(userInfo.assigned_reviewer_at)
      : undefined,
    assignedUploaderAt: userInfo.assigned_uploader_at
      ? new Date(userInfo.assigned_uploader_at)
      : undefined,

    createdAt: new Date(userInfo.created_at),
    updatedAt: new Date(userInfo.updated_at),
  } as UserInfo;
};
