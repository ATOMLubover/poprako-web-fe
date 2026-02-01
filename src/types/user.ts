export type UserInfo = {
  id: string;
  qq: string;
  nickname: string;

  isAdmin: boolean;

  assignedTranslatorAt?: Date;
  assignedProofreaderAt?: Date;
  assignedTypesetterAt?: Date;
  assignedRedrawerAt?: Date;
  assignedReviewerAt?: Date;
  assignedUploaderAt?: Date;

  lastAssignedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
};

// 角色定义配置（用于漫画分配等场景）
export const ROLES = [
  { key: "isTranslator", label: "翻译", field: "assignedTranslatorAt" },
  { key: "isProofreader", label: "校对", field: "assignedProofreaderAt" },
  { key: "isTypesetter", label: "嵌字", field: "assignedTypesetterAt" },
  { key: "isRedrawer", label: "美工", field: "assignedRedrawerAt" },
  { key: "isReviewer", label: "监修", field: "assignedReviewerAt" },
] as const;

export type RoleKey = (typeof ROLES)[number]["key"];
