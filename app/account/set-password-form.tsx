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
import { useRouter } from "next/navigation";
import { EmailAuthProvider, linkWithCredential } from "firebase/auth";
import { useForm, type FieldPath, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z
  .object({
    password: passwordValidation,
    passwordConfirm: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.passwordConfirm) {
      ctx.addIssue({
        message: "Passwords do not match",
        path: ["passwordConfirm"],
        code: "custom",
      });
    }
  });

type SetPasswordFormValues = z.infer<typeof formSchema>;

type PasswordFieldProps = {
  form: UseFormReturn<SetPasswordFormValues>;
  name: FieldPath<SetPasswordFormValues>;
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

export default function SetPasswordForm() {
  const auth = useAuth();
  const router = useRouter();

  const form = useForm<SetPasswordFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      passwordConfirm: "",
    },
  });

  const handleSubmit = async (data: SetPasswordFormValues) => {
    const user = auth.currentUser;

    if (!user?.email) {
      toast.error("You must be signed in to set a password");
      return;
    }

    try {
      await linkWithCredential(
        user,
        EmailAuthProvider.credential(user.email, data.password),
      );
      await user.reload();

      toast.success("Password sign-in enabled");
      form.reset();
      router.refresh();
    } catch (error) {
      const code = getFirebaseErrorCode(error);

      if (code === "auth/requires-recent-login") {
        toast.error("Sign in with Google again before setting a password");
        return;
      }

      if (code === "auth/provider-already-linked") {
        toast.success("Password sign-in is already enabled");
        router.refresh();
        return;
      }

      toast.error("Could not set password");
    }
  };

  return (
    <div className="mt-5 border-t pt-5">
      <h2 className="pb-2 text-2xl font-bold">Set Password</h2>

      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <fieldset
          className="flex flex-col gap-4"
          disabled={form.formState.isSubmitting}
        >
          <FieldGroup>
            <PasswordField
              form={form}
              name="password"
              label="Password"
              placeholder="Password"
            />

            <PasswordField
              form={form}
              name="passwordConfirm"
              label="Confirm Password"
              placeholder="Confirm Password"
            />
          </FieldGroup>

          <Button type="submit">
            {form.formState.isSubmitting
              ? "Setting Password..."
              : "Set Password"}
          </Button>
        </fieldset>
      </form>
    </div>
  );
}
