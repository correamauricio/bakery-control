import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { verifySession } from "@/lib/auth/session";
import { listUserOrganizations } from "@/services/organization.service";
import { listQuotations } from "@/services/quotation.service";
import { QuotationsList } from "./_components/quotations-list";

export default async function QuotationsPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    const organizations = await listUserOrganizations(session.user.id);
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const initialData = await listQuotations(organizationId, {
    page: 1,
    pageSize: 20,
  });

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Compra de estoque
        </h1>
        <p className="text-sm text-muted-foreground">
          Crie pedidos de orçamento, acompanhe o envio aos fornecedores e
          gerencie suas compras.
        </p>
      </div>

      <QuotationsList initialData={initialData} />
    </div>
  );
}
