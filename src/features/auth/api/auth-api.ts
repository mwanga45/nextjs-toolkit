import { AUTH_ENDPOINTS } from "@/config/constants";
import { api, handleApiError, request, type ApiResponse } from "@/lib/api";
import { tokenStorage } from "@/lib/auth/token-storage";
import { tokenPairSchema, userSchema, type User } from "@/features/auth/types";
import type { z } from "zod";
import type {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@/features/auth/schemas/auth";

type Credentials = Pick<z.infer<typeof loginSchema>, "email" | "password">;

/** Validates the token pair, stores it, and reports a normal ApiResponse. */
async function authenticate(
  call: () => Promise<{ data: unknown }>,
): Promise<ApiResponse> {
  try {
    const body = (await call()).data as {
      success?: boolean;
      message?: string;
      data?: unknown;
    };
    const tokens = tokenPairSchema.safeParse(body?.data ?? body);
    if (!tokens.success) {
      return {
        success: false,
        message: body?.message ?? "Invalid server response",
      };
    }
    tokenStorage.setTokens(tokens.data);
    return { success: true, message: body?.message ?? "Signed in" };
  } catch (error) {
    return handleApiError(error);
  }
}

export const login = (input: Credentials) =>
  authenticate(() => api.post(AUTH_ENDPOINTS.login, input));

export const register = (input: z.infer<typeof registerSchema>) =>
  authenticate(() => api.post(AUTH_ENDPOINTS.register, input));

/** Best effort: the local session is cleared even if the server call fails. */
export async function logout(): Promise<void> {
  try {
    await api.post(AUTH_ENDPOINTS.logout);
  } catch {
    // ignore
  } finally {
    tokenStorage.clear();
  }
}

export const forgotPassword = (input: z.infer<typeof forgotPasswordSchema>) =>
  request(() => api.post(AUTH_ENDPOINTS.forgotPassword, input));

export const resetPassword = (input: z.infer<typeof resetPasswordSchema>) =>
  request(() => api.post(AUTH_ENDPOINTS.resetPassword, input));

export const verifyEmail = (input: z.infer<typeof verifyEmailSchema>) =>
  request(() => api.post(AUTH_ENDPOINTS.verifyEmail, input));

export async function getCurrentUser(): Promise<ApiResponse<User>> {
  const result = await request<unknown>(() => api.get(AUTH_ENDPOINTS.me));
  if (!result.success || result.data === undefined) {
    return { success: false, message: result.message, status: result.status };
  }
  const parsed = userSchema.safeParse(result.data);
  if (!parsed.success) {
    return { success: false, message: "Invalid user response" };
  }
  return { success: true, message: result.message, data: parsed.data };
}
