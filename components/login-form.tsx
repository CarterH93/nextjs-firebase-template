"use client";

import ContinueWithGoogleButton from "@/components/continue-with-google-button";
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
import { buildReturnToHref } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm, type FieldPath, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof formSchema>;

type LoginFieldProps = {
  form: UseFormReturn<LoginFormValues>;
  name: FieldPath<LoginFormValues>;
  label: string;
  placeholder: string;
  type?: React.HTMLInputTypeAttribute;
};

function LoginField({
  form,
  name,
  label,
  placeholder,
  type = "text",
}: LoginFieldProps) {
  const error = form.formState.errors[name];

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        aria-invalid={!!error}
        {...form.register(name)}
      />

      {error && <FieldError errors={[error]} />}
    </Field>
  );
}

export default function LoginForm({
  onSuccess,
  returnTo,
}: {
  onSuccess?: () => void;
  returnTo?: string | null;
}) {
  const auth = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const handleSubmit = async (data: LoginFormValues) => {
    try {
      await auth.loginWithEmail(data.email, data.password);
      onSuccess?.();
    } catch (error) {
      if (getFirebaseErrorCode(error) === "auth/invalid-credential") {
        toast.error("Error!", {
          description: "Incorrect credentials.",
        });
        return;
      }

      toast.error("Error!", {
        description: "An error occurred",
      });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <fieldset
          disabled={form.formState.isSubmitting}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <LoginField
              form={form}
              name="email"
              label="Email"
              placeholder="Email"
              type="email"
            />

            <LoginField
              form={form}
              name="password"
              label="Password"
              placeholder="Password"
              type="password"
            />
          </FieldGroup>

          <Button type="submit">
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>

          <div>
            Forgotten your password?
            <Link
              href={buildReturnToHref("/forgot-password", returnTo)}
              className="pl-2 underline"
            >
              Reset it here.
            </Link>
          </div>

          <div className="pb-5 text-center">or</div>
        </fieldset>
      </form>

      <ContinueWithGoogleButton mode="login" returnTo={returnTo} />
    </div>
  );
}
