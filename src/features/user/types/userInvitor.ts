export type InvitationInfo = {
  invitorID: string;
  inviteeQQ: string;
  assignTranslator: boolean;
  assignProofreader: boolean;
  assignTypesetter: boolean;
  assignRedrawer: boolean;
  assignReviewer: boolean;
  assignUploader: boolean;
  pending: boolean;
  createdAt: Date;
};

export type CreateInvitationArgs = {
  inviteeQQ: string;
  assignTranslator?: boolean;
  assignProofreader?: boolean;
  assignTypesetter?: boolean;
  assignRedrawer?: boolean;
  assignReviewer?: boolean;
  assignUploader?: boolean;
};

export type CreateInvitationReply = {
  invitationCode: string;
};

export type PatchUserArgs = {
  id: string;
  nickname?: string;
  qq?: string;
};
