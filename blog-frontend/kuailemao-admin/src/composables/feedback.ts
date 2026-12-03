import { reactive } from "vue";
import type { ResponseBody } from "~/utils/request";

export type FeedbackType = "success" | "info" | "warning" | "error";

export interface SnackbarItem {
  id: number;
  type: FeedbackType;
  message: string;
  description?: string;
  visible: boolean;
}

export interface ConfirmOptions {
  title?: string;
  content?: string;
  okText?: string;
  cancelText?: string;
  okType?: "primary" | "danger";
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
}

export interface NotificationOptions {
  message?: string;
  description?: string;
  duration?: number;
}

let seed = 0;

const snackbars = reactive<SnackbarItem[]>([]);

function removeSnackbar(id: number) {
  const idx = snackbars.findIndex((item) => item.id === id);
  if (idx > -1) snackbars.splice(idx, 1);
}

function pushSnackbar(
  type: FeedbackType,
  content: string,
  description?: string,
  duration = 3000
) {
  const id = ++seed;
  snackbars.push({
    id,
    type,
    message: content,
    description,
    visible: true,
  });
  // duration <= 0 表示不自动关闭（由调用方手动关闭）
  if (duration > 0) {
    const hideTimer = setTimeout(() => {
      const target = snackbars.find((item) => item.id === id);
      if (target) target.visible = false;
    }, duration);
    const removeTimer = setTimeout(() => removeSnackbar(id), duration + 400);
    void hideTimer;
    void removeTimer;
  }
  return id;
}

/** 对齐 antd message 的全局实例 */
export const message = {
  success(content: string, duration?: number): void {
    pushSnackbar("success", content, undefined, duration);
  },
  error(content: string, duration?: number): void {
    pushSnackbar("error", content, undefined, duration);
  },
  warn(content: string, duration?: number): void {
    pushSnackbar("warning", content, undefined, duration);
  },
  warning(content: string, duration?: number): void {
    pushSnackbar("warning", content, undefined, duration);
  },
  info(content: string, duration?: number): void {
    pushSnackbar("info", content, undefined, duration);
  },
  /** 返回手动关闭函数（对齐 antd message.loading） */
  loading(content: string, duration?: number): () => void {
    const id = pushSnackbar("info", content, undefined, duration);
    return () => removeSnackbar(id);
  },
};

/**
 * API 层错误捕获：展示提示并返回一个失败响应体，
 * 避免 .catch() 返回值污染 Promise 类型。
 */
export function catchApiError(msg: unknown): ResponseBody<any> {
  message.warn(String(msg));
  return { code: -1, msg: String(msg) };
}

/** 对齐 antd notification 的全局实例 */
export const notification = {
  success(options: NotificationOptions) {
    return pushSnackbar(
      "success",
      options.message ?? "",
      options.description,
      options.duration
    );
  },
  error(options: NotificationOptions) {
    return pushSnackbar(
      "error",
      options.message ?? "",
      options.description,
      options.duration
    );
  },
  warning(options: NotificationOptions) {
    return pushSnackbar(
      "warning",
      options.message ?? "",
      options.description,
      options.duration
    );
  },
  info(options: NotificationOptions) {
    return pushSnackbar(
      "info",
      options.message ?? "",
      options.description,
      options.duration
    );
  },
};

const confirmState = reactive<{ visible: boolean; options: ConfirmOptions }>({
  visible: false,
  options: {},
});

function openConfirm(options: ConfirmOptions) {
  confirmState.options = options;
  confirmState.visible = true;
}

/** 对齐 antd Modal 的静态 confirm 用法 */
export const Modal = {
  confirm(options: ConfirmOptions) {
    openConfirm(options);
  },
  info(options: ConfirmOptions) {
    openConfirm({ ...options, okText: options.okText ?? "知道了" });
  },
  success(options: ConfirmOptions) {
    openConfirm(options);
  },
  error(options: ConfirmOptions) {
    openConfirm({ ...options, okType: "danger" });
  },
  warning(options: ConfirmOptions) {
    openConfirm(options);
  },
};

/** 供宿主组件读取状态 */
export function useFeedback() {
  return { snackbars, confirmState };
}
