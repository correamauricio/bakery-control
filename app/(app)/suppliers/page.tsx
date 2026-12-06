import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { verifySession } from "@/lib/auth/session";
import { listUserOrganizations } from "@/services/organization.service";
import { listSuppliers } from "@/services/supplier.service";
import { SuppliersTable } from "./_components/suppliers-table";

export default async function SuppliersPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    const organizations = await listUserOrganizations(session.user.id);
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const initialData = await listSuppliers(organizationId, {
    page: 1,
    pageSize: 20,
  });

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Fornecedores
        </h1>
        <p className="text-sm text-muted-foreground">
          Cadastre e gerencie os fornecedores da sua padaria para agilizar o
          envio de cotações pelo WhatsApp.
        </p>
      </div>

      <SuppliersTable initialData={initialData} />
    </div>
  );
}
