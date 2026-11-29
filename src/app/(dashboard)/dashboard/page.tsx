"use client";

import { RoleGate } from "@/components/shared/role-gate";
import { can } from "@/config/permissions";
import { useAuth } from "@/providers/auth-provider";

export default function DashboardPage() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-slate-600">Loading...</p>
      </main>
    );
  }
  if (!user) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-slate-600">Your session has expired.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Signed in as <strong>{user.name ?? user.email ?? user.id}</strong> (
        {user.role})
      </p>
      <RoleGate role={user.role} allowed={["admin"]}>
        {can(user.role, "manage:users") ? (
          <section className="mt-8 rounded-lg border bg-white p-6">
            <h2 className="font-semibold">Administrator tools</h2>
            <p className="mt-2 text-sm text-slate-600">
              This area is visible only to administrators.
            </p>
          </section>
        ) : null}
      </RoleGate>
    </main>
  );
}
