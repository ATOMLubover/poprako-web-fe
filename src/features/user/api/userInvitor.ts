import httpClient from "@/utils/httpClient";
import type {
  CreateInvitationArgs,
  CreateInvitationReply,
  InvitationInfo,
} from "../types/userInvitor";

export const fetchInvitationCode = async (args: CreateInvitationArgs) => {
  type RawArgs = {
    invitee_qq: string;
    assign_translator?: boolean;
    assign_proofreader?: boolean;
    assign_typesetter?: boolean;
    assign_redrawer?: boolean;
    assign_reviewer?: boolean;
    assign_uploader?: boolean;
  };

  type RawReply = {
    invitation_code: string;
  };

  const rawArgs: RawArgs = {
    invitee_qq: args.inviteeQQ,
    assign_translator: args.assignTranslator,
    assign_proofreader: args.assignProofreader,
    assign_typesetter: args.assignTypesetter,
    assign_redrawer: args.assignRedrawer,
    assign_reviewer: args.assignReviewer,
    assign_uploader: args.assignUploader,
  };

  const reply: RawReply = await httpClient.post("/users/invitations", rawArgs);

  return {
    invitationCode: reply.invitation_code,
  } as CreateInvitationReply;
};

export const fetchInvitations = async () => {
  type RawInvitationInfo = {
    id: string;
    invitor_id: string;
    invitee_qq: string;
    assign_translator: boolean;
    assign_proofreader: boolean;
    assign_typesetter: boolean;
    assign_redrawer: boolean;
    assign_reviewer: boolean;
    assign_uploader: boolean;
    pending: boolean;
    created_at: number;
  };

  const reply: RawInvitationInfo[] = await httpClient.get("/users/invitations");

  if (!reply || reply.length === 0) {
    return [];
  }

  return reply.map((inv) => ({
    id: inv.id,
    invitorID: inv.invitor_id,
    inviteeQQ: inv.invitee_qq,
    assignTranslator: inv.assign_translator,
    assignProofreader: inv.assign_proofreader,
    assignTypesetter: inv.assign_typesetter,
    assignRedrawer: inv.assign_redrawer,
    assignReviewer: inv.assign_reviewer,
    assignUploader: inv.assign_uploader,
    pending: inv.pending,
    createdAt: new Date(inv.created_at * 1000),
  })) as InvitationInfo[];
};
