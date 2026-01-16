import NatureButton from "./NatureButton";

type Props = {
  /** 当前的页数 */
  currIndex: number;
  /** 总页数 */
  totalPages?: number;
  /** 点击上一页的处理程序 */
  onPageUp: () => void;
  /** 点击下一页的处理程序 */
  onPageDown: () => void;
  /** 禁用上翻页 */
  disabeldPageUp?: boolean;
  /** 禁用下翻页 */
  disabeldPageDown?: boolean;
};

export default function PageFooter({
  currIndex,
  totalPages,
  onPageUp,
  onPageDown,
  disabeldPageDown = false,
  disabeldPageUp = false,
}: Props) {
  if (currIndex <= 1) {
    disabeldPageUp = true;
  }

  if (totalPages !== undefined && currIndex >= totalPages) {
    disabeldPageDown = true;
  }

  return (
    <footer className="mt-auto flex justify-center space-x-1 py-2">
      <NatureButton
        onClick={onPageUp}
        minWidth={2}
        variant="cloud"
        isDisabled={disabeldPageUp}
      >
        {"<"}
      </NatureButton>

      <input
        type="text"
        readOnly
        className="w-12 rounded-md border border-gray-300 text-center shadow-sm"
        value={currIndex}
      />

      {/** 只在有总页数时才显示 */}
      {totalPages !== undefined ? ` / ${totalPages}` : null}

      <NatureButton
        onClick={onPageDown}
        minWidth={2}
        variant="cloud"
        isDisabled={disabeldPageDown}
      >
        {">"}
      </NatureButton>
    </footer>
  );
}
