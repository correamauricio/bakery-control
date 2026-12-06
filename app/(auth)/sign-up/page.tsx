import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/sign-up-form";
import { ROUTES } from "@/constants/routes";
import { getSession } from "@/lib/auth/session";

export default async function SignUpPage() {
  const session = await getSession();

  if (session?.user) {
    redirect(ROUTES.home);
  }

  return <SignUpForm />;
}
