import { verifySession } from "@/lib/auth/session";
import { columns, Payment } from "./columns";
import { DataTable } from "./data-table";

async function getData(): Promise<Payment[]> {
  // Fetch data from your API here.
  return [
    {
      id: "728ed52f",
      amount: 100,
      status: "pending",
      email: "m@example.com",
    },
    {
      id: "489e1d42",
      amount: 125,
      status: "processing",
      email: "carlos.padaria@exemplo.com",
    },
    {
      id: "62a0c71e",
      amount: 340,
      status: "success",
      email: "ana.paula@exemplo.com",
    },
    {
      id: "89b3f1a0",
      amount: 45,
      status: "failed",
      email: "joao.pedro@exemplo.com",
    },
    {
      id: "3e5d7a9b",
      amount: 230,
      status: "success",
      email: "mariana.silva@exemplo.com",
    },
    {
      id: "9c1b4f8d",
      amount: 89,
      status: "processing",
      email: "lucas.oliveira@exemplo.com",
    },
    {
      id: "1f8e2d7c",
      amount: 512,
      status: "success",
      email: "beatriz.souza@exemplo.com",
    },
    {
      id: "5a4b3c2d",
      amount: 75,
      status: "pending",
      email: "fernando.costa@exemplo.com",
    },
    {
      id: "7d6c5b4a",
      amount: 180,
      status: "success",
      email: "patricia.lima@exemplo.com",
    },
    {
      id: "2b3c4d5e",
      amount: 95,
      status: "failed",
      email: "roberto.santos@exemplo.com",
    },
    {
      id: "8e7d6c5b",
      amount: 420,
      status: "processing",
      email: "camila.alves@exemplo.com",
    },
    {
      id: "4f5e6d7c",
      amount: 60,
      status: "success",
      email: "gabriel.martins@exemplo.com",
    },
  ];
}

export default async function ProductsPage() {
  const session = await verifySession();
  const data = await getData();

  return (
    <div className="container mx-auto py-10">
      <DataTable columns={columns} data={data} />
    </div>
  );
}
