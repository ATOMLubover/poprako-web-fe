import cn from "classnames";

type Props = {
  /** 自然语言标签内容 */
  content: string;
  /** 字体大小，单位为 rem */
  fontSize?: number;
  /** 额外的 className */
  className?: string;
};

export default function NatureTag({
  content,
  fontSize = 0.5,
  className,
}: Props) {
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5",
        "text-center font-semibold text-gray-700",
        className,
      )}
      style={{
        fontSize: `${fontSize}rem`,
      }}
    >
      {content}
    </span>
  );
}
