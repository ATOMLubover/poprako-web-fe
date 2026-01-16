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

  createdAt: Date;
  updatedAt: Date;
};
