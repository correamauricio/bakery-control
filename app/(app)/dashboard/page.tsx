import { verifySession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await verifySession();
  return <h1 className="px-4 lg:gap-2 lg:px-6">Home Page</h1>;
}
