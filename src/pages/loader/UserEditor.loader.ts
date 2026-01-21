import { fetchUser } from "@/features/user/api/user";
import type { LoaderFunctionArgs } from "react-router-dom";

export const userEditorLoader = async ({ params }: LoaderFunctionArgs) => {
  const { userId } = params;

  return await fetchUser(userId!);
};
