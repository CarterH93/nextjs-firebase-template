import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildReturnToHref, getSingleSearchParam } from "@/lib/utils";
import RegisterForm from "./register-form";
import Link from "next/link";

type RegisterPageProps = {
  searchParams: Promise<{
    returnTo?: string | string[];
  }>;
};

export default async function Register({ searchParams }: RegisterPageProps) {
  const returnTo = getSingleSearchParam((await searchParams).returnTo);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-bold">Register</CardTitle>
      </CardHeader>
      <CardContent>
        <RegisterForm returnTo={returnTo} />
      </CardContent>
      <CardFooter>
        Already have an account?
        <Link
          href={buildReturnToHref("/login", returnTo)}
          className="pl-2 underline"
        >
          Log in here
        </Link>
      </CardFooter>
    </Card>
  );
}
