import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildReturnToHref, getSingleSearchParam } from "@/lib/utils";
import LoginForm from "./login-form";
import Link from "next/link";

type LoginPageProps = {
  searchParams: Promise<{
    returnTo?: string | string[];
  }>;
};

export default async function Login({ searchParams }: LoginPageProps) {
  const returnTo = getSingleSearchParam((await searchParams).returnTo);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-bold">Login</CardTitle>
      </CardHeader>
      <CardContent>
        <LoginForm returnTo={returnTo} />
      </CardContent>
      <CardFooter>
        Don&apos;t have an account?
        <Link
          href={buildReturnToHref("/register", returnTo)}
          className="underline pl-2"
        >
          Register here.
        </Link>
      </CardFooter>
    </Card>
  );
}
