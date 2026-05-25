"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import { getFirebaseErrorCode } from "@/lib/firebase-auth-errors";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function LinkGoogleButton() {
  const auth = useAuth();
  const router = useRouter();
  const [isLinking, setIsLinking] = useState(false);

  const handleClick = async () => {
    setIsLinking(true);

    try {
      await auth.linkWithGoogle();
      toast.success("Google sign-in connected");
      router.refresh();
    } catch (error) {
      const code = getFirebaseErrorCode(error);

      if (code === "auth/provider-already-linked") {
        toast.success("Google sign-in is already connected");
        router.refresh();
        return;
      }

      if (code === "auth/credential-already-in-use") {
        toast.error("This Google account is already connected elsewhere");
        return;
      }

      if (code === "auth/popup-closed-by-user") {
        toast.error("Google sign-in was cancelled");
        return;
      }

      if (code === "auth/google-email-mismatch") {
        toast.error("Use the matching Google account", {
          description:
            "The Google account email must match this account's email address.",
        });
        return;
      }

      toast.error("Could not connect Google sign-in");
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <div className="mt-5 border-t pt-5">
      <h2 className="pb-2 text-2xl font-bold">Google Sign-in</h2>

      <Button
        type="button"
        variant="outline"
        onClick={handleClick}
        disabled={isLinking}
        className="w-full"
      >
        {isLinking ? "Connecting Google..." : "Connect Google"}
      </Button>
    </div>
  );
}
