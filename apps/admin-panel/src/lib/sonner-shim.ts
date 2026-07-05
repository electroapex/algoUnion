import { createElement } from "react";
import { toast as hotToast, Toaster as HotToaster } from "react-hot-toast";

export const toast = {
  success(message: string) {
    return hotToast.success(message);
  },
  error(message: string) {
    return hotToast.error(message);
  },
  info(message: string) {
    return hotToast(message);
  },
  warning(message: string) {
    return hotToast(message);
  }
};

export function Toaster(props: any) {
  return createElement(HotToaster, props);
}
