"use client";

import { useEffect, useState, useTransition } from "react";
import { verifyEmail } from "@/features/auth/api/auth-api";

export default function VerifyEmailStatus({ token }: { token: string }) {
  const [message, setMessage] = useState("Verifying...");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    startTransition(async () => {
      const result = await verifyEmail({ token });
      setMessage(
        result.success
          ? "Email verified successfully."
          : "Verification failed.",
      );
    });
  }, [startTransition, token]);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Verify email</h1>
      <p aria-live="polite">{pending ? "Verifying..." : message}</p>
    </div>
  );
}
