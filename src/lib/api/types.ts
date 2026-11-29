/**
 * Envelope every backend endpoint is expected to return:
 *   { success: boolean, message: string, data?: T }
 * Adjust here if your backend uses a different shape.
 */
export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  /** Field-level validation errors, e.g. { email: ["Invalid email"] }. */
  errors?: Record<string, string[]>;
  /** HTTP status when the failure came from an HTTP response. */
  status?: number;
}

/** Raw body shape sent by the backend (everything optional, never trusted). */
export interface RawApiBody<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}
