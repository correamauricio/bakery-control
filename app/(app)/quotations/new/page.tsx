import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";

import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { verifySession } from "@/lib/auth/session";
import { listUserOrganizations } from "@/services/organization.service";
import { listAllProducts } from "@/services/product.service";
import { listAllSuppliers } from "@/services/supplier.service";
import { QuotationForm } from "../_components/quotation-form";

export default async function NewQuotationPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;
  const organizations = await listUserOrganizations(session.user.id);

  if (!organizationId) {
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const activeOrg = organizations.find((org) => org.id === organizationId);
  const [products, suppliers] = await Promise.all([
    listAllProducts(organizationId),
    listAllSuppliers(organizationId),
  ]);

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-2">
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2"
            nativeButton={false}
            render={<Link href={ROUTES.quotations.list} />}
          >
            <IconArrowLeft data-icon="inline-start" />
            Voltar para orçamentos
          </Button>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Novo orçamento
        </h1>
        <p className="text-sm text-muted-foreground">
          Selecione os produtos, quantidades e fornecedores para gerar a
          mensagem de cotação.
        </p>
      </div>

      <QuotationForm
        mode="create"
        organizationName={activeOrg?.name ?? "Padaria"}
        products={products}
        suppliers={suppliers}
      />
    </div>
  );
}
