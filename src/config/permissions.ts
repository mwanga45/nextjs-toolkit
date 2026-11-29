import type { Role } from "@/lib/auth/jwt";

export type Permission = "manage:users" | "view:dashboard";

export function can(role: Role, permission: Permission): boolean {
  if (permission === "view:dashboard") return true;
  return role === "admin";
}
