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
import { getAuthRedirectTarget } from "@/lib/utils";
import { registerUserSchema } from "@/validation/registerUser";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

type RegisterFormValues = z.infer<typeof registerUserSchema>;

type TextFieldProps = {
  name: FieldPath<RegisterFormValues>;
  label: string;
  placeholder: string;
  type?: React.HTMLInputTypeAttribute;
  form: ReturnType<typeof useForm<RegisterFormValues>>;
};

function TextField({
  name,
  label,
  placeholder,
  type = "text",
  form,
}: TextFieldProps) {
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

export default function RegisterForm({ returnTo }: { returnTo: string | null }) {
  const auth = useAuth();
  const router = useRouter();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerUserSchema),
    defaultValues: {
      email: "",
      password: "",
      passwordConfirm: "",
    },
  });
  const handleSubmit = async (data: RegisterFormValues) => {
    try {
      await auth.registerWithEmail(data.email, data.password);
    } catch (error) {
      const message =
        getFirebaseErrorCode(error) === "auth/email-already-in-use"
          ? "An account already exists for this email address"
          : "Could not register user";

      toast.error("Error!", {
        description: message,
      });
      return;
    }

    toast.success("Success!", {
      description: "Your account was created successfully!",
    });

    router.replace(getAuthRedirectTarget(returnTo));
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <fieldset
          disabled={form.formState.isSubmitting}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <TextField
              form={form}
              name="email"
              label="Email"
              placeholder="Email"
              type="email"
            />

            <TextField
              form={form}
              name="password"
              label="Password"
              placeholder="Password"
              type="password"
            />

            <TextField
              form={form}
              name="passwordConfirm"
              label="Confirm password"
              placeholder="Confirm password"
              type="password"
            />
          </FieldGroup>

          <Button type="submit">
            {form.formState.isSubmitting ? "Registering..." : "Register"}
          </Button>

          <div className="text-center">or</div>
        </fieldset>
      </form>

      <ContinueWithGoogleButton mode="register" returnTo={returnTo} />
    </div>
  );
}
