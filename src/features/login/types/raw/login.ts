export type RawLoginArgs = {
  qq: string;
  password: string;
  nickname?: string;
  invitation_code?: string;
};

export type RawLoginReply = {
  token: string;
};
