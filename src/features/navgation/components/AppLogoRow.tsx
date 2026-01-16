import { Trees } from "lucide-react";
import cn from "classnames";

type Props = {
  title: string;
};

export default function AppLogoRow({ title }: Props) {
  return (
    <div className="flex items-center text-[#2e3c33]">
      <Trees className="ml-1.5 h-7 w-7 shrink-0" />
      <span
        className={cn(
          "ml-4 text-lg font-bold tracking-tight opacity-0 transition-opacity duration-300",
          "group-hover:opacity-100",
        )}
      >
        {title}
      </span>
    </div>
  );
}
