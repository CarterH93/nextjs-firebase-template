"use client";

import CommonLoginForm from "@/components/login-form";
import { replaceAfterAuth } from "@/lib/auth-navigation";

export default function LoginForm({ returnTo }: { returnTo: string | null }) {
  return (
    <CommonLoginForm
      returnTo={returnTo}
      onSuccess={() => replaceAfterAuth(returnTo)}
    />
  );
}
