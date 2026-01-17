import cn from "classnames";
import LoadingDots from "@/components/common/LodingDots";
import { useAppStore } from "@/store/app";
import { useEffect, useState } from "react";
import { NatureSelect, type Option } from "@/components/common/NatureSelect";
import { NatureSwitch } from "@/components/common/NatureSwitch";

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
        <NatureSwitch trueText={"噢耶"} falseText="曼波" onChange={() => {}} />
      )}
    </div>
  );
}
