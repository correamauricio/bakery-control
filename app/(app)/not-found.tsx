import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <div className="p-8 pt-0">
      <h1 className="text-xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-muted-foreground">
        A página solicitada não existe ou não está disponível.
      </p>
      <Link href="/dashboard" className="mt-4 inline-block underline">
        Voltar ao dashboard
      </Link>
    </div>
  );
}
