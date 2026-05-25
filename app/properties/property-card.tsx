"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActionState } from "react";
import { deleteProperty } from "./actions";
import type { DeletePropertyState } from "./types";

export type PropertyCardRecord = {
  id: string;
  name?: string;
};

const initialDeleteState: DeletePropertyState = {
  status: "idle",
  message: "",
};

function formatPropertyName(value: string | undefined, fallback: string) {
  if (typeof value === "string" && value.trim()) {
    return value;
  }

  return fallback;
}

type PropertyCardProps = {
  property: PropertyCardRecord;
};

export function PropertyCard({ property }: PropertyCardProps) {
  const [state, formAction, isPending] = useActionState(
    deleteProperty,
    initialDeleteState,
  );

  const name = formatPropertyName(property.name, `Property ${property.id}`);

  return (
    <Card size="sm" className="border-slate-200">
      <CardHeader>
        <CardTitle className="text-xl">{name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-slate-500">
        <p>This property is tied to your account.</p>

        <form action={formAction} className="space-y-3">
          <input type="hidden" name="propertyId" value={property.id} />
          <div className="flex flex-col gap-2">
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
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending ? "Deleting..." : "Delete Property"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
