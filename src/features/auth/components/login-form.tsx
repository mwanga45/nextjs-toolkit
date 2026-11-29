"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/features/auth/schemas/auth";
import { login } from "@/features/auth/api/auth-api";
import { useAuth } from "@/providers/auth-provider";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { sanitizeNextPath } from "@/lib/utils";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { sync } = useAuth();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", next },
  });

  function submit(values: z.infer<typeof loginSchema>) {
    setMessage("");
    startTransition(async () => {
      const result = await login({
        email: values.email,
        password: values.password,
      });
      if (!result.success) {
        setMessage(result.message);
        for (const [field, errors] of Object.entries(result.errors ?? {})) {
          if (errors[0] && (field === "email" || field === "password")) {
            form.setError(field, { message: errors[0] });
          }
        }
        return;
      }
      sync();
      router.replace(sanitizeNextPath(values.next));
    });
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
      {message ? (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p className="text-sm text-red-600">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          {...form.register("password")}
        />
        {form.formState.errors.password ? (
          <p className="text-sm text-red-600">
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>
      <input type="hidden" {...form.register("next")} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
