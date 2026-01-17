import cn from "classnames";
import LoadingDots from "@/components/common/LodingDots";
import { useAppStore } from "@/store/app";
import { useEffect, useState } from "react";
import { NatureSelect, type Option } from "@/components/common/NatureSelect";

export default function TestPage() {
  const getCurrUser = useAppStore((state) => state.getCurrUser);
  const [isLoading, setIsLoading] = useState(true);

  // 挂载时加载 漫画简略信息列表
  useEffect(() => {
    const fetchData = async () => {
      // setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setIsLoading(false);
    };

    fetchData();
  }, []);

  const options: Option[] = [
    {
      id: "opt-1",
      text: "选项1",
    },
    {
      id: "opt-2",
      text: "选项2",
    },
    {
      id: "opt-3",
      text: "选项3",
    },
  ];

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center",
        "bg-transparent",
      )}
    >
      {isLoading ? (
        <LoadingDots />
      ) : (
        <NatureSelect hintText="请选择" options={options} />
      )}
    </div>
  );
}
