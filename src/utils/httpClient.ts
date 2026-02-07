// src/utils/request.ts
import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { getAuthToken } from "./authStore";

const config: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL!,
  // 将请求超时从 10 秒增加到 180 秒（更适合大型或慢速请求）
  timeout: 180000,
  headers: {
    "Content-Type": "application/json",
  },
};

const CLIENT = axios.create(config);

CLIENT.interceptors.request.use(
  (config) => {
    // 添加 auth token 到请求头
    const token = getAuthToken();

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 响应拦截器
CLIENT.interceptors.response.use(
  (response: AxiosResponse) => {
    /**
     * 统一后端返回的格式如下：
     * type HTTPRslt[T any] struct {
     *     Code uint16 `json:"code"`
     *      Msg  string `json:"msg,omitempty"`
     *      Data *T     `json:"data,omitempty"`
     * }
     *
     * 解包：优先返回 `data.data`（后端真正的 payload），如果不存在则退回到 `data`。
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const respData = response.data as any;

    if (
      respData &&
      typeof respData === "object" &&
      Object.prototype.hasOwnProperty.call(respData, "data")
    ) {
      return respData.data;
    }

    return respData;
  },
  (error) => {
    console.debug("HTTP error: ", error);

    // 统一处理错误
    if (error.response?.status === 401) {
      console.error("登录失效");

      // 如果是 401，则直接跳转 /login 页面
      import("@/router").then(({ router }) => {
        router.navigate("/login", { replace: true });
      });
    }

    // 后端应该返回 msg 字段和 code 字段
    return Promise.reject(error.response?.data.msg);
  },
);

// 为 OSS 预签名上传创建独立客户端，避免自动添加额外头部（如 Origin、Authorization）
// 这些头部会破坏签名验证
const OSS_CLIENT = axios.create({
  timeout: 30000, // OSS 上传可能较慢，延长超时
});

// OSS 客户端不使用通用的请求/响应拦截器

export { OSS_CLIENT };
export default CLIENT;
