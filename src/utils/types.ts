// 通用异步函数类型定义
export type AsyncFunc<R> = () => R | Promise<R>;
