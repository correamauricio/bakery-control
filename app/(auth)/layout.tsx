import {
  IconBrandWhatsapp,
  IconBread,
  IconPackage,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { Card, CardContent } from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";

const highlights = [
  {
    icon: IconPackage,
    title: "Catálogo organizado",
    description: "Gerencie ingredientes, insumos e categorias da sua padaria.",
  },
  {
    icon: IconTruckDelivery,
    title: "Fornecedores centralizados",
    description: "Mantenha contatos atualizados e acesse o histórico rápido.",
  },
  {
    icon: IconBrandWhatsapp,
    title: "Cotações via WhatsApp",
    description: "Monte listas de compra e envie orçamentos com um clique.",
  },
];

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6 md:max-w-4xl">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            {children}
            <div className="hidden flex-col justify-between bg-primary p-8 text-primary-foreground md:flex">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary-foreground/15">
                  <IconBread className="size-5" />
                </div>
                <span className="text-lg font-semibold tracking-tight">
                  Padaria Vó Maria
                </span>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Controle de estoque e compras
                  </h2>
                  <p className="text-sm text-primary-foreground/80">
                    Simplifique o dia a dia das compras de insumos com
                    organização e agilidade.
                  </p>
                </div>

                <ul className="flex flex-col gap-3.5">
                  {highlights.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.title} className="flex items-start gap-3">
                        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-foreground/10">
                          <Icon className="size-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {item.title}
                          </span>
                          <span className="text-xs text-primary-foreground/75">
                            {item.description}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <p className="text-xs text-primary-foreground/60">
                Gestão multi-organização com controle de acesso seguro.
              </p>
            </div>
          </CardContent>
        </Card>
        <FieldDescription className="px-6 text-center">
          Sistema interno de gestão de compras e insumos — Padaria Vó Maria.
        </FieldDescription>
      </div>
    </div>
  );
}
