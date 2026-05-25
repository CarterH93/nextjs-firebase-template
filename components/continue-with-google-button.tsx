"use client";

import { getAuthRedirectTarget } from "@/lib/utils";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { useState } from "react";
import {
  getErrorMessage,
  getFirebaseErrorCode,
} from "@/lib/firebase-auth-errors";

type ContinueWithGoogleButtonProps = {
  mode: "login" | "register";
  returnTo?: string | null;
};

export default function ContinueWithGoogleButton({
  mode,
  returnTo,
}: ContinueWithGoogleButtonProps) {
  const auth = useAuth();
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);

    try {
      if (mode === "register") {
        await auth.registerWithGoogle();
      } else {
        await auth.loginWithGoogle();
      }

      router.replace(getAuthRedirectTarget(returnTo));
      router.refresh();
    } catch (error) {
      const code = getFirebaseErrorCode(error);
      const message = getErrorMessage(error);

      if (
        code === "auth/email-already-in-use" ||
        code === "auth/account-conflict" ||
        code === "auth/account-exists-with-different-credential" ||
        message === "Account already exists for this email address"
      ) {
        toast.error("An account already exists for this email address");
        return;
      }

      if (code === "auth/popup-closed-by-user") {
        toast.error("Google sign-in was cancelled");
        return;
      }

      if (mode === "register") {
        console.error(error);
        toast.error("Could not create account with Google");
        return;
      }

      console.error(error);
      toast.error("Could not continue with Google");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={isPending}
      className="w-full"
    >
      {isPending ? "Continuing..." : "Continue with Google"}
    </Button>
  );
}
