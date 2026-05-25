"use client";

import { useAuth } from "@/context/auth";
import { buildReturnToHref } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "./ui/button";

export default function AuthButtons() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const auth = useAuth();
  const currentRoute = searchParams.toString()
    ? `${pathname}?${searchParams.toString()}`
    : pathname;
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password");
  const loginHref = isAuthRoute
    ? "/login"
    : buildReturnToHref("/login", currentRoute);
  const registerHref = isAuthRoute
    ? "/register"
    : buildReturnToHref("/register", currentRoute);

  if (!auth.isAuthReady) {
    return <div className="h-7 w-36" aria-hidden="true" />;
  }

  return (
    <div>
      {!!auth.currentUser && (
        <div className="flex gap-2 items-center">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-white/20 bg-white text-sky-950 hover:bg-slate-100 hover:text-sky-950"
          >
            <Link href="/account">My Account</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/20 bg-white text-sky-950 hover:bg-slate-100 hover:text-sky-950"
            onClick={async () => {
              await auth.logout();
              router.refresh();
            }}
          >
            Logout
          </Button>
        </div>
      )}
      {!auth.currentUser && (
        <div className="flex gap-2 items-center">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-white/20 bg-white text-sky-950 hover:bg-slate-100 hover:text-sky-950"
          >
            <Link href={loginHref}>Login</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-white/20 bg-white text-sky-950 hover:bg-slate-100 hover:text-sky-950"
          >
            <Link href={registerHref}>Signup</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
