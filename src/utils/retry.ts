/**
 * 带指数退避的重试工具函数
 * @param fn 需要重试的异步函数
 * @param maxRetries 最大重试次数（默认 3 次）
 * @param baseDelay 基础延迟时间（毫秒，默认 1000ms）
 * @returns 返回函数执行结果，如果所有重试都失败则抛出最后的错误
 */
export async function retryWithExponentialBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // 尝试执行函数
      const result = await fn();
      return result;
    } catch (error) {
      lastError = error;

      // 如果已达到最大重试次数，不再重试
      if (attempt === maxRetries) {
        break;
      }

      // 计算指数退避延迟时间：baseDelay * 2^attempt
      const delay = baseDelay * Math.pow(2, attempt);
      console.debug(
        `[Retry] Attempt ${attempt + 1} failed, retrying after ${delay}ms...`,
      );

      // 等待后再重试
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // 所有重试都失败，抛出最后的错误
  throw lastError;
}

/**
 * 固定间隔重试工具函数（不使用指数退避）
 * @param fn 需要重试的异步函数
 * @param maxRetries 最大重试次数（默认 5 次）
 * @param delay 固定延迟时间（毫秒，默认 500ms）
 * @returns 返回函数执行结果，如果所有重试都失败则抛出最后的错误
 */
export async function retryFixed<T>(
  fn: () => Promise<T>,
  maxRetries: number = 5,
  delay: number = 500,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === maxRetries) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
