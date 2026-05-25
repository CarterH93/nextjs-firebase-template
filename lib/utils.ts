import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getSafeReturnTo(returnTo: string | null | undefined) {
  if (!returnTo || !returnTo.startsWith("/") || returnTo.startsWith("//")) {
    return undefined;
  }

  return returnTo;
}

export function getSingleSearchParam(
  value: string | string[] | null | undefined,
) {
  return Array.isArray(value) ? value[0] : (value ?? null);
}

export function getAuthRedirectTarget(returnTo: string | null | undefined) {
  return getSafeReturnTo(returnTo) ?? "/properties";
}

export function buildReturnToPath(
  pathname: string,
  returnTo: string | null | undefined,
) {
  const safeReturnTo = getSafeReturnTo(returnTo);

  if (!safeReturnTo) {
    return pathname;
  }

  const params = new URLSearchParams({ returnTo: safeReturnTo });
  return `${pathname}?${params.toString()}`;
}

export function buildReturnToHref(
  pathname: string,
  returnTo: string | null | undefined,
) {
  const safeReturnTo = getSafeReturnTo(returnTo);

  return safeReturnTo
    ? { pathname, query: { returnTo: safeReturnTo } }
    : pathname;
}
