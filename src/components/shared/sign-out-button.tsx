"use client";

import { useState } from "react";
import { useAuth } from "@/providers/auth-provider";

export function SignOutButton() {
  const { signOut } = useAuth();
  const [pending, setPending] = useState(false);
  return (
    <button
      className="rounded-md border px-3 py-2 text-sm disabled:opacity-50"
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await signOut();
      }}
    >
      {pending ? "Signing out..." : "Sign out"}
    </button>
  );
}
