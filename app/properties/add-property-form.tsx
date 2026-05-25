"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useEffect, useRef, useActionState } from "react";
import { useRouter } from "next/navigation";
import { createProperty } from "./actions";
import type { PropertyFormState } from "./types";

const initialState: PropertyFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

function PropertyInputField({
  name,
  label,
  placeholder,
  error,
}: {
  name: keyof PropertyFormState["fieldErrors"];
  label: string;
  placeholder: string;
  error?: string;
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <FieldContent>
        <Input
          id={name}
          name={name}
          type="text"
          placeholder={placeholder}
          aria-invalid={!!error}
        />
        {error ? <FieldError>{error}</FieldError> : null}
      </FieldContent>
    </Field>
  );
}

export function AddPropertyForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    createProperty,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      router.refresh();
    }
  }, [router, state.status]);

  return (
    <Card className="border-slate-200 bg-slate-50">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Add New Property</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-slate-500">
          New properties are saved to your account and only appear in your own
          property list.
        </p>

        <form ref={formRef} action={formAction} className="space-y-4">
          <FieldGroup>
            <PropertyInputField
              name="name"
              label="Property Name"
              placeholder="Sunset Villa"
              error={state.fieldErrors.name}
            />
          </FieldGroup>

          <div className="flex flex-col gap-3">
            {state.message ? (
              <p
                className={
                  state.status === "error"
                    ? "text-sm text-red-600"
                    : "text-sm text-emerald-700"
                }
                aria-live="polite"
              >
                {state.message}
              </p>
            ) : null}

            <Button type="submit" disabled={isPending} className="w-fit">
              {isPending ? "Adding Property..." : "Add Property"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
