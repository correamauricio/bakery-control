import { notFound } from "next/navigation";
import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { verifySession } from "@/lib/auth/session";
import { listUserOrganizations } from "@/services/organization.service";
import { listAllProducts } from "@/services/product.service";
import { getQuotationById } from "@/services/quotation.service";
import { listAllSuppliers } from "@/services/supplier.service";
import { quotationIdSchema } from "@/validations/quotation.schema";
import { QuotationDetailClient } from "../_components/quotation-detail-client";

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    const organizations = await listUserOrganizations(session.user.id);
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const parsedId = quotationIdSchema.safeParse({ id });
  if (!parsedId.success) {
    notFound();
  }

  const [quotation, products, suppliers] = await Promise.all([
    getQuotationById(organizationId, parsedId.data.id),
    listAllProducts(organizationId),
    listAllSuppliers(organizationId),
  ]);

  if (!quotation) {
    notFound();
  }

  return (
    <div className="px-4 lg:px-6">
      <QuotationDetailClient
        quotation={quotation}
        products={products}
        suppliers={suppliers}
      />
    </div>
  );
}
