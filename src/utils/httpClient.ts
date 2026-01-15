// src/utils/request.ts
import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { getAuthToken } from "./authStore";

const config: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL!,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
};

const service: AxiosInstance = axios.create(config);

service.interceptors.request.use(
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
service.interceptors.response.use(
  (response: AxiosResponse) => {
    /**
     * 统一后端返回的格式如下：
     * type HTTPRslt[T any] struct {
     *     Code uint16 `json:"code"`
     *      Msg  string `json:"msg,omitempty"`
     *      Data *T     `json:"data,omitempty"`
     * }
     */
    return response.data;
  },
  (error) => {
    // 统一处理错误
    if (error.response?.status === 401) {
      console.error("登录失效");
    }

    return Promise.reject(error);
  },
);

export default service;
