import { redirect } from "next/navigation";
import { SignInForm } from "@/components/sign-in-form";
import { ROUTES } from "@/constants/routes";
import { getSession } from "@/lib/auth/session";

export default async function SignInPage() {
  const session = await getSession();

  if (session?.user) {
    redirect(ROUTES.home);
  }

  return <SignInForm />;
}
