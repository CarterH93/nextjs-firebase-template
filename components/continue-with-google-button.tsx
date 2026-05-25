"use client";

import { replaceAfterAuth } from "@/lib/auth-navigation";
import { useAuth } from "@/context/auth";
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
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);

    try {
      if (mode === "register") {
        await auth.registerWithGoogle();
      } else {
        await auth.loginWithGoogle();
      }

      replaceAfterAuth(returnTo);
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

      if (code === "auth/unauthorized-domain") {
        toast.error("Google sign-in is not enabled for this domain", {
          description:
            "Add this Vercel domain in Firebase Authentication authorized domains.",
        });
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
