"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";
import { getFirebaseErrorCode } from "@/lib/firebase-auth-errors";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  type User,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteAccount } from "./actions";
import { toast } from "sonner";

type DeleteAccountButtonProps = {
  canUseGoogle: boolean;
  canUsePassword: boolean;
};

type ReauthenticatedUser = User & { email: string };

export default function DeleteAccountButton({
  canUseGoogle,
  canUsePassword,
}: DeleteAccountButtonProps) {
  const auth = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [password, setPassword] = useState("");
  const canUsePasswordOnly = canUsePassword && !canUseGoogle;

  const deleteAfterReauthentication = async (
    reauthenticate: (user: ReauthenticatedUser) => Promise<void>,
  ) => {
    const user = auth.currentUser;

    if (!user?.email) {
      toast.error("You must be signed in to delete your account");
      return;
    }

    setIsDeleting(true);

    try {
      await reauthenticate(user as ReauthenticatedUser);
      const idToken = await user.getIdToken(true);
      const result = await deleteAccount({ idToken });
      await auth.logout().catch((error) => {
        console.error(
          "Failed to clear local auth after account deletion",
          error,
        );
      });
      if (result.appDataDeleted) {
        toast.success("Your account was deleted successfully");
      } else {
        toast.error(
          "Your account was deleted, but some app data could not be removed automatically.",
        );
      }
      setOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error: unknown) {
      const code = getFirebaseErrorCode(error);

      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password"
      ) {
        toast.error("Your current password is incorrect");
        return;
      }

      if (code === "auth/user-mismatch") {
        toast.error("Sign in with the same Google account to continue");
        return;
      }

      if (code === "auth/popup-closed-by-user") {
        toast.error("Google sign-in was cancelled");
        return;
      }

      if (code === "auth/requires-recent-login") {
        toast.error("Sign in again before deleting your account");
        return;
      }

      toast.error("An error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePasswordDelete = async () => {
    if (!password) {
      toast.error("Enter your current password to continue");
      return;
    }

    await deleteAfterReauthentication(async (user) => {
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email, password),
      );
    });
  };

  const handleGoogleDelete = async () => {
    await deleteAfterReauthentication(async (user) => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await reauthenticateWithPopup(user, provider);
    });
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setPassword("");
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="w-full">
          Delete Account
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure you want to delete your account?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>
              This action cannot be undone. This will permanently delete your
              account and remove all your data from our servers.
              {canUsePasswordOnly ? (
                <div className="mt-4 space-y-2 text-left">
                  <Label htmlFor="delete-account-password">
                    Current password
                  </Label>
                  <Input
                    id="delete-account-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    autoComplete="current-password"
                  />
                </div>
              ) : null}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          {canUseGoogle ? (
            <Button
              type="button"
              variant="destructive"
              onClick={handleGoogleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete with Google"}
            </Button>
          ) : null}
          {canUsePasswordOnly ? (
            <Button
              type="button"
              variant="destructive"
              onClick={handlePasswordDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Account"}
            </Button>
          ) : null}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
