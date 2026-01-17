export type ToastType = "success" | "error" | "info";

export type Toast = {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
};

export type ToastContextValue = {
  showToast: (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
};
