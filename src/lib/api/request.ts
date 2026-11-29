import type { AxiosResponse } from "axios";
import { handleApiError } from "./handle-error";
import type { ApiResponse, RawApiBody } from "./types";

/**
 * Runs an axios call and normalises the result into an ApiResponse<T>, so the
 * try/catch + envelope handling is written once, here.
 *
 *   export const getOrder = (id: string) =>
 *     request<Order>(() => api.get(`/sales/order-info/${id}`));
 */
export async function request<T = undefined>(
  call: () => Promise<AxiosResponse<RawApiBody<T>>>,
): Promise<ApiResponse<T>> {
  try {
    const resp = (await call()).data;
    const success = Boolean(resp?.success);
    const message = resp?.message ?? "";
    if (resp?.data !== undefined && success) {
      return { message, success, data: resp.data };
    }
    return { message, success, errors: resp?.errors };
  } catch (error) {
    return handleApiError(error);
  }
}
