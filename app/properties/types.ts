export type PropertyFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Partial<Record<"name", string>>;
};

export type DeletePropertyState = {
  status: "idle" | "success" | "error";
  message: string;
};
