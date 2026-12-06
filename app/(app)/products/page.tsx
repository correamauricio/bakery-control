import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { verifySession } from "@/lib/auth/session";
import {
  listProductCategories,
  listProducts,
} from "@/services/product.service";
import { columns } from "./columns";
import { DataTable } from "./data-table";

export default async function ProductsPage() {
  const session = await verifySession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    return (
      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Nenhuma organização ativa</CardTitle>
            <CardDescription>
              Selecione ou crie uma organização para visualizar os produtos.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const [initialData, categories] = await Promise.all([
    listProducts(organizationId, { page: 1, pageSize: 20 }),
    listProductCategories(organizationId),
  ]);

  return (
    <div className="flex flex-col gap-6 px-4 lg:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Produtos
        </h1>
        <p className="text-sm text-muted-foreground">
          Visualize e filtre os produtos cadastrados na sua organização.
        </p>
      </div>

      <DataTable
        columns={columns}
        initialData={initialData}
        categories={categories}
      />
    </div>
  );
}
