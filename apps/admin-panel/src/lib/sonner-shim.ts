import { createElement } from "react";
import { toast as hotToast, Toaster as HotToaster } from "react-hot-toast";

export const toast = {
  success(message: string, options?: any) {
    return hotToast.success(message, options);
  },
  error(message: string, options?: any) {
    return hotToast.error(message, options);
  },
  info(message: string, options?: any) {
    return hotToast(message, options);
  },
  warning(message: string, options?: any) {
    return hotToast(message, options);
  },
  loading(message: string, options?: any) {
    return hotToast.loading(message, options);
  },
  dismiss(toastId?: string) {
    return hotToast.dismiss(toastId);
  }
};

export function Toaster(props: any) {
  return createElement(HotToaster, props);
}
