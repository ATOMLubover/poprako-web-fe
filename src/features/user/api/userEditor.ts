import httpClient from "@/utils/httpClient";
import type { PatchUserRoleArgs } from "../types/userEditor";
import type { PatchUserArgs } from "../types/userInvitor";

export const patchUserInfo = async (args: PatchUserArgs) => {
  type RawArgs = {
    id: string;
    nickname?: string;
    qq?: string;
  };

  const rawArgs: RawArgs = {
    id: args.id,
    nickname: args.nickname,
    qq: args.qq,
  };

  await httpClient.patch(`/users/${args.id}`, rawArgs);
};

export const patchUserRole = async (args: PatchUserRoleArgs) => {
  type RawRole = {
    role: string;
    assigned: boolean;
  };

  type RawArgs = {
    id: string;
    roles: RawRole[];
  };

  const rawArgs: RawArgs = {
    id: args.id,
    roles: args.roles.map((userRole) => ({
      role: userRole.role,
      assigned: userRole.assigned,
    })),
  };

  await httpClient.patch(`/users/${args.id}/roles`, rawArgs);
};
