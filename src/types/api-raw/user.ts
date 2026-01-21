export type RawUserInfo = {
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

  last_assigned_at?: number;

  created_at: string;
  updated_at: string;
};

