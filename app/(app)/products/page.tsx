import { EmptyOrganizationState } from "@/components/empty-organization-state";
import { verifySession } from "@/lib/auth/session";
import { listUserOrganizations } from "@/services/organization.service";
import {
  listProductCategoriesWithCount,
  listProducts,
} from "@/services/product.service";
import { DataTable } from "./data-table";

export default async function ProductsPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    const organizations = await listUserOrganizations(session.user.id);
    return <EmptyOrganizationState organizations={organizations} />;
  }

  const [initialData, categories] = await Promise.all([
    listProducts(organizationId, { page: 1, pageSize: 20 }),
    listProductCategoriesWithCount(organizationId),
  ]);

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Produtos
        </h1>
        <p className="text-sm text-muted-foreground">
          Cadastre, filtre e gerencie os produtos e categorias da sua
          organização.
        </p>
      </div>

      <DataTable initialData={initialData} initialCategories={categories} />
    </div>
  );
}
