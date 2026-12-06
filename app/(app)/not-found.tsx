import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";

export default function AppNotFound() {
  return (
    <div className="px-4 lg:px-6">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Página não encontrada</CardTitle>
          <CardDescription>
            A página solicitada não existe, foi removida ou você não possui
            permissão para acessá-la.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link href={ROUTES.home} />}>
            <IconArrowLeft data-icon="inline-start" />
            Voltar ao início
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
