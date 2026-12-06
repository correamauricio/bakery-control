import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { getSession } from "@/lib/auth/session";

export default async function RootPage() {
  const session = await getSession();
  redirect(session?.user ? ROUTES.home : ROUTES.auth.signIn);
}
