import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { verifySession } from "@/lib/auth/session";
import { getDashboardData } from "@/services/dashboard.service";
import { listUserOrganizations } from "@/services/organization.service";
import { CategoryChart } from "./_components/category-chart";
import { DashboardKpis } from "./_components/dashboard-kpis";
import { RecentQuotations } from "./_components/recent-quotations";

export default async function DashboardPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    const organizations = await listUserOrganizations(session.user.id);
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const data = await getDashboardData(organizationId);

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Olá, {session.user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe os indicadores de produtos, fornecedores e compras da sua
          padaria.
        </p>
      </div>

      <DashboardKpis data={data} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <CategoryChart data={data.productsByCategory} />
        </div>
        <div className="lg:col-span-3">
          <RecentQuotations quotations={data.recentQuotations} />
        </div>
      </div>
    </div>
  );
}
