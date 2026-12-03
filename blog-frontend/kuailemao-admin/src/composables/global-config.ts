import { message, Modal, notification } from "~/composables/feedback";

export function useGlobalConfig() {
  return {
    message,
    modal: Modal,
    notification,
  };
}

export function useMessage() {
  return message;
}

export function useModal() {
  return Modal;
}

export function useNotification() {
  return notification;
}
