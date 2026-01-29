import { useEffect, useState, useRef, type RefObject } from "react";

/**
 * Intersection Observer Hook - 用于检测元素是否进入视口
 * @param options IntersectionObserver 配置项
 * @param triggerOnce 是否只触发一次（懒加载场景使用）
 * @returns [ref, isIntersecting]
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>(
  options: IntersectionObserverInit = {
    threshold: 0,
    root: null,
    rootMargin: "200px", // 提前 200px 加载
  },
  triggerOnce: boolean = true,
): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      const isElementIntersecting = entry.isIntersecting;
      if (triggerOnce && isElementIntersecting) {
        setIntersecting(true);
        observer.disconnect();
      } else {
        setIntersecting(isElementIntersecting);
      }
    }, options);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [options.threshold, options.root, options.rootMargin, triggerOnce]);

  return [ref, isIntersecting];
}
