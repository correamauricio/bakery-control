import { requireRole } from "@/lib/auth/session";

export default async function AdminPage() {
  const session = await requireRole(["admin"]);
  return <h1 className="px-4 lg:gap-2 lg:px-6">Admin Page</h1>;
}
