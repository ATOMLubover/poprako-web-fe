import httpClient from "@/utils/httpClient";
import type { FilterOpt } from "../types/userList";
import type { UserInfo } from "@/types/user";
import type { RawUserInfo } from "@/types/api-raw/user";
import { userInfoFromRaw } from "@/types/utils/user";

export const fetchUsers = async (opt: FilterOpt) => {
  type QueryParams = {
    nn?: string;
    qq?: string;
    ia?: boolean;
    itsl?: boolean;
    ipr?: boolean;
    itst?: boolean;
    ird?: boolean;
    irv?: boolean;
    iul?: boolean;
    offset: number;
    limit: number;
  };

  const params: QueryParams = {
    offset: opt.offset,
    limit: opt.limit,

    nn: opt.nickname,
    qq: opt.qq,
    ia: opt.isAdmin,
    itsl: opt.isTranslator,
    ipr: opt.isProofreader,
    itst: opt.isTypesetter,
    ird: opt.isRedrawer,
    irv: opt.isReviewer,
    iul: opt.isUploader,
  };

  const reply: RawUserInfo[] = await httpClient.get("/users", {
    method: "GET",
    params,
  });

  return reply.map(userInfoFromRaw) as UserInfo[];
};
