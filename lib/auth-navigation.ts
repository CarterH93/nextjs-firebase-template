"use client";

import { getAuthRedirectTarget } from "./utils";

export function replaceAfterAuth(returnTo: string | null | undefined) {
  window.location.replace(getAuthRedirectTarget(returnTo));
}
