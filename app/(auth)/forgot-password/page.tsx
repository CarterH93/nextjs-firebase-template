import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSingleSearchParam } from "@/lib/utils";
import ForgotPasswordForm from "./forgot-password-form";

type ForgotPasswordPageProps = {
  searchParams: Promise<{
    returnTo?: string | string[];
  }>;
};

export default async function ForgotPassword({
  searchParams,
}: ForgotPasswordPageProps) {
  const returnTo = getSingleSearchParam((await searchParams).returnTo);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-bold">Forgot Password</CardTitle>
        <CardDescription>
          Enter your email address below and we will send you a link to reset
          your password
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm returnTo={returnTo} />
      </CardContent>
    </Card>
  );
}
