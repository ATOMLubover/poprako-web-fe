import { getCurrUser } from "@/utils/user";

export const userListLoader = async () => {
  return await getCurrUser();
};
