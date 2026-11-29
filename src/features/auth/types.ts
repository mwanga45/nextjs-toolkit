import { z } from "zod";
import { roleSchema, type Role } from "@/lib/auth/jwt";

export interface User {
  id: string;
  email?: string;
  name?: string;
  role: Role;
}

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  role: roleSchema,
});

export const tokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
