"use client";

import CommonLoginForm from "@/components/login-form";
import { getAuthRedirectTarget } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function LoginForm({ returnTo }: { returnTo: string | null }) {
  const router = useRouter();

  return (
    <CommonLoginForm
      returnTo={returnTo}
      onSuccess={() => {
        router.replace(getAuthRedirectTarget(returnTo));
        router.refresh();
      }}
    />
  );
}
