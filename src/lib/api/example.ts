import { api, handleApiError, request, type ApiResponse } from "@/lib/api";

/**
 * Reference only: copy one of these two styles when adding an endpoint.
 * Delete this file once you have real API functions.
 */
export interface CustomerOrderDetails {
  id: string;
  customerName: string;
  total: number;
}

// Style 1: explicit, same shape as you would write by hand.
export async function customerDetailsInfo(
  orderID: string,
): Promise<ApiResponse<CustomerOrderDetails>> {
  try {
    const response = await api.get(`/sales/order-info/${orderID}`);
    const resp = response.data;
    if (resp.data && resp.success) {
      return { message: resp.message, success: resp.success, data: resp.data };
    }
    return { message: resp.message, success: resp.success };
  } catch (error) {
    return handleApiError(error);
  }
}

// Style 2: the same thing in one line via request().
export const customerDetailsInfoShort = (orderID: string) =>
  request<CustomerOrderDetails>(() => api.get(`/sales/order-info/${orderID}`));
