import { IconChevronRight, IconMessageCirclePlus } from "@tabler/icons-react";

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { verifySession } from "@/lib/auth/session";

export default async function QuotationsPage() {
  const session = await verifySession();
  return (
    <div className="flex w-full flex-col gap-6 px-4 lg:gap-2 lg:px-6">
      <Item
        variant="outline"
        size="sm"
        render={
          <Link href={ROUTES.quotations.new}>
            <ItemMedia>
              <IconMessageCirclePlus className="size-5"></IconMessageCirclePlus>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Novo orçamento</ItemTitle>
              <ItemDescription>
                Montar minha lista de produtos e enviar mensagem pedindo
                orçamento aos fornecedores selecionados.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <IconChevronRight className="size-4" />
            </ItemActions>
          </Link>
        }
      />
    </div>
  );
}
