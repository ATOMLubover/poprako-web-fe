import httpClient from "@/utils/httpClient";
import type { LoginArgs } from "./types";
import type { UserInfo } from "@/types/user";

export const loginUser = async (args: LoginArgs) => {
  type RawArgs = {
    qq: string;
    password: string;
    nickname?: string;
    invitation_code?: string;
  };

  type RawReply = {
    token: string;
  };

  const rawArgs: RawArgs = {
    qq: args.qq,
    password: args.password,
    nickname: args.nickname,
    invitation_code: args.invitationCode,
  };

  const reply: RawReply = await httpClient.post("/login", {
    method: "POST",
    body: JSON.stringify(rawArgs),
  });

  return reply.token;
};

export const fetchCurrUser = async () => {
  type RawReply = {
    id: string;
    qq: string;
    nickname: string;
    is_admin: boolean;

    assigned_translator_at?: string;
    assigned_proofreader_at?: string;
    assigned_typesetter_at?: string;
    assigned_redrawer_at?: string;
    assigned_reviewer_at?: string;
    assigned_uploader_at?: string;

    created_at: string;
    updated_at: string;
  };

  const userInfo: RawReply = await httpClient.get("/users/me", {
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
