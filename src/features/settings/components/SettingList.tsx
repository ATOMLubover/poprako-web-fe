import cn from "classnames";

type Props = {
  /** 注入的 settings */
  children: React.ReactNode;
  /** 注入的样式 */
  className?: string;
};

export default function SettingList({ children, className }: Props) {
  return (
    <div
      className={cn(
        "w-full max-w-md overflow-hidden rounded-2xl",
        "border border-gray-100 bg-white shadow-sm",
        className,
      )}
    >
      <div className="divide-y divide-gray-50">{children}</div>
    </div>
  );
}
