import cn from "classnames";

type Variant = "mist" | "rose" | "cloud";

type Props = {
  /** 自然语言标签内容 */
  content: string;
  /** 颜色变体，可选，默认 mist */
  variant?: Variant;
  /** 字体大小，单位为 rem */
  fontSize?: number;
  /** 额外的 className */
  className?: string;
};

export default function NatureTag({
  content,
  variant = "mist",
  fontSize = 0.5,
  className,
}: Props) {
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5",
        "text-center font-semibold",
        variant === "mist" && "theme-mist",
        variant === "rose" && "theme-rose",
        variant === "cloud" && "theme-cloud",

        "bg-(--theme-secondary)",
        "text-(--theme-primary)",
        "border-(--theme-border)",

        "shadow-sm",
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
