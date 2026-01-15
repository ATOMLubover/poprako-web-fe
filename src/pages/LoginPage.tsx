import { LoginCard } from "@/features/login";
import cn from "classnames";

export default function LoginPage() {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      <LoginCard />
    </div>
  );
}
