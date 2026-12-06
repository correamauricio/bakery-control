import { requireRole } from "@/lib/auth/session";
import {
  getAdminOverviewStats,
  listAdminUsers,
} from "@/services/admin.service";
import { AdminStats } from "./_components/admin-stats";
import { UsersTable } from "./_components/users-table";

export default async function AdminPage() {
  const session = await requireRole(["admin"]);

  const [users, stats] = await Promise.all([
    listAdminUsers(),
    getAdminOverviewStats(),
  ]);

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Administração
        </h1>
        <p className="text-sm text-muted-foreground">
          Gerencie usuários, permissões de acesso (RBAC) e acompanhe os números
          gerais do sistema.
        </p>
      </div>

      <AdminStats stats={stats} />
      <UsersTable users={users} currentUserId={session.user.id} />
    </div>
  );
}
