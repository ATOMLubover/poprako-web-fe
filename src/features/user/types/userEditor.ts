export type Role =
  | "translator"
  | "proofreader"
  | "typesetter"
  | "redrawer"
  | "reviewer"
  | "uploader"
  | "admin";

export type UserRole = {
  role: Role;
  assigned: boolean;
};

export type PatchUserRoleArgs = {
  id: string;
  roles: UserRole[];
};
