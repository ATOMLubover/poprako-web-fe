export type LoginArgs = {
  qq: string;
  password: string;
  nickname?: string;
  invitationCode?: string;
};

export type LoginReply = {
  token: string;
};
