/**
 * 并发任务队列
 * 限制同时执行的任务数量，超出部分排队等待
 */
export class WorkerQueue {
  private maxConcurrency: number;
  private running = 0;
  private queue: (() => void)[] = [];

  constructor(maxConcurrency: number = 8) {
    this.maxConcurrency = maxConcurrency;
  }

  /**
   * 将任务加入队列
   * @param task 返回 Promise 的任务函数
   * @returns 任务完成后的结果
   */
  async enqueue<T>(task: () => Promise<T>): Promise<T> {
    // 等待获取执行槽位
    if (this.running >= this.maxConcurrency) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }

    this.running++;

    try {
      return await task();
    } finally {
      this.running--;
      // 释放槽位给下一个等待的任务
      const next = this.queue.shift();
      if (next) next();
    }
  }

  /** 当前正在执行的任务数 */
  get runningCount() {
    return this.running;
  }

  /** 当前排队等待的任务数 */
  get pendingCount() {
    return this.queue.length;
  }
}
