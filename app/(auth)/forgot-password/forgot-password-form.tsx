"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/firebase/client";
import { buildReturnToPath } from "@/lib/utils";
import { sendPasswordResetEmail } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function ForgotPasswordForm({
  returnTo,
}: {
  returnTo: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();

        setIsSending(true);

        try {
          await sendPasswordResetEmail(auth, email);
          toast.success("Password reset email sent", {
            description: "Check your inbox for the reset link.",
          });
          router.push(buildReturnToPath("/login", returnTo));
          router.refresh();
        } catch {
          toast.error("Could not send reset email");
        } finally {
          setIsSending(false);
        }
      }}
      className="flex flex-col gap-4"
    >
      <div className="space-y-2">
        <Label htmlFor="reset-email">Email</Label>
        <Input
          id="reset-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </div>
      <Button className="w-full" type="submit" disabled={isSending}>
        {isSending ? "Sending..." : "Reset Password"}
      </Button>
    </form>
  );
}
