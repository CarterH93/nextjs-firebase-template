import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { auth } from "@/firebase/server";
import { verifySessionCookie } from "@/firebase/session";
import UpdatePasswordForm from "./update-password-form";
import DeleteAccountButton from "./delete-account-button";
import SetPasswordForm from "./set-password-form";
import LinkGoogleButton from "./link-google-button";

function AccountUnavailable() {
  return (
    <div className="max-w-screen-sm mx-auto">
      <Card className="mt-10">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">My Account</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Account details are unavailable for this session.
        </CardContent>
      </Card>
    </div>
  );
}

export default async function Account() {
  const decodedToken = await verifySessionCookie();

  if (!decodedToken) {
    return <AccountUnavailable />;
  }

  const user = await auth.getUser(decodedToken.uid).catch(() => null);

  if (!user) {
    return <AccountUnavailable />;
  }

  const providerIds = user.providerData.map((provider) => provider.providerId);
  const isPasswordProvider = providerIds.includes("password");
  const isGoogleProvider = providerIds.includes("google.com");

  return (
    <div className="max-w-screen-sm mx-auto">
      <Card className="mt-10">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">My Account</CardTitle>
        </CardHeader>
        <CardContent>
          <Label>Email</Label>
          <div>{decodedToken.email}</div>
          {isPasswordProvider ? <UpdatePasswordForm /> : <SetPasswordForm />}
          {isPasswordProvider && !isGoogleProvider ? (
            <LinkGoogleButton />
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-col items-start">
          <h2 className="text-red-500 text-2xl font-bold mb-2">Danger Zone</h2>
          <DeleteAccountButton
            canUseGoogle={isGoogleProvider}
            canUsePassword={isPasswordProvider}
          />
        </CardFooter>
      </Card>
    </div>
  );
}
