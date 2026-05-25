"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth";
import { getFirebaseErrorCode } from "@/lib/firebase-auth-errors";
import { passwordValidation } from "@/validation/registerUser";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { useForm, type FieldPath, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z
  .object({
    currentPassword: passwordValidation,
    newPassword: passwordValidation,
    newPasswordConfirm: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.newPasswordConfirm) {
      ctx.addIssue({
        message: "Passwords do not match",
        path: ["newPasswordConfirm"],
        code: "custom",
      });
    }
  });

type UpdatePasswordFormValues = z.infer<typeof formSchema>;

type PasswordFieldProps = {
  form: UseFormReturn<UpdatePasswordFormValues>;
  name: FieldPath<UpdatePasswordFormValues>;
  label: string;
  placeholder: string;
};

function PasswordField({ form, name, label, placeholder }: PasswordFieldProps) {
  const error = form.formState.errors[name];

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>

      <Input
        id={name}
        type="password"
        placeholder={placeholder}
        aria-invalid={!!error}
        {...form.register(name)}
      />

      {error && <FieldError errors={[error]} />}
    </Field>
  );
}

export default function UpdatePasswordForm() {
  const auth = useAuth();

  const form = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      newPasswordConfirm: "",
    },
  });

  const handleSubmit = async (data: UpdatePasswordFormValues) => {
    const user = auth.currentUser;

    if (!user?.email) {
      toast.error("You must be signed in to update your password");
      return;
    }

    try {
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email, data.currentPassword),
      );

      await updatePassword(user, data.newPassword);

      toast.success("Password updated successfully");
      form.reset();
    } catch (error) {
      if (getFirebaseErrorCode(error) === "auth/invalid-credential") {
        toast.error("Your current password is incorrect");
        return;
      }

      toast.error("An error occurred");
    }
  };

  return (
    <div className="mt-5 border-t pt-5">
      <h2 className="pb-2 text-2xl font-bold">Update Password</h2>

      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <fieldset
          className="flex flex-col gap-4"
          disabled={form.formState.isSubmitting}
        >
          <FieldGroup>
            <PasswordField
              form={form}
              name="currentPassword"
              label="Current Password"
              placeholder="Current Password"
            />

            <PasswordField
              form={form}
              name="newPassword"
              label="New Password"
              placeholder="New Password"
            />

            <PasswordField
              form={form}
              name="newPasswordConfirm"
              label="Confirm New Password"
              placeholder="Confirm New Password"
            />
          </FieldGroup>

          <Button type="submit">
            {form.formState.isSubmitting
              ? "Updating Password..."
              : "Update Password"}
          </Button>
        </fieldset>
      </form>
    </div>
  );
}
