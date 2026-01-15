import httpClient from "@/utils/httpClient";
import type { LoginArgs, LoginReply } from "./types";
import type { UserInfo } from "@/types/user";

export const loginUser = async (args: LoginArgs) => {
  const reply: LoginReply = await httpClient.post("/login", {
    method: "POST",
    body: JSON.stringify(args),
  });

  return reply.token;
};

export const fetchCurrUser = async () => {
  const userInfo: UserInfo = await httpClient.get("/users/me", {
    method: "GET",
  });

  return userInfo;
};
