// app/sign-in/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { SignInForm } from "@/components/sign-in-form";
import { ROUTES } from "@/constants/routes";

export default async function SignInPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect(ROUTES.home);
  }

  return (
    <div>
      <SignInForm />
    </div>
  );
}
