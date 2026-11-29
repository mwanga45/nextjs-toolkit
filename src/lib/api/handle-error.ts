import axios from "axios";
import type { ApiResponse, RawApiBody } from "./types";

/**
 * Turn anything thrown by axios (or otherwise) into an ApiResponse, so callers
 * never need to inspect error objects. Assignable to ApiResponse<T> for any T.
 */
export function handleApiError(error: unknown): ApiResponse<never> {
  if (axios.isAxiosError<RawApiBody>(error)) {
    if (error.response) {
      const body = error.response.data;
      return {
        success: false,
        message: body?.message || error.response.statusText || "Request failed",
        errors: body?.errors,
        status: error.response.status,
      };
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return {
        success: false,
        message: "The request timed out. Please try again.",
      };
    }
    return {
      success: false,
      message: "Network error. Check your connection and try again.",
    };
  }
  if (error instanceof Error) {
    return { success: false, message: error.message };
  }
  return { success: false, message: "Something went wrong" };
}
