export type RawComicBrief = {
  id: string;

  workset_id: string;
  workset_index: number;
  index: number;

  author: string;
  title: string;

  page_count: number;

  translating_started_at?: number;
  translating_completed_at?: number;
  proofreading_started_at?: number;
  proofreading_completed_at?: number;
  typesetting_started_at?: number;
  typesetting_completed_at?: number;
  reviewing_completed_at?: number;
  uploading_completed_at?: number;
};

export type RawComicInfo = {
  id: string;

  workset_id: string;
  workset_index: number;
  index: number;

  creator_id: string;
  creator_nickname: string;

  author: string;
  title: string;
  // description?: string;
  // comment?: string;

  page_count: number;

  translating_started_at?: number;
  translating_completed_at?: number;
  proofreading_started_at?: number;
  proofreading_completed_at?: number;
  typesetting_started_at?: number;
  typesetting_completed_at?: number;
  reviewing_completed_at?: number;
  uploading_completed_at?: number;

  created_at: number;
  updated_at: number;
};
