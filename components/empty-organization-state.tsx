"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { IconBuildingStore, IconCheck } from "@tabler/icons-react";

import {
  CreateOrganizationForm,
  switchActiveOrganization,
} from "@/components/organization-switcher";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { OrganizationSummary } from "@/services/organization.service";

interface EmptyOrganizationStateProps {
  organizations: OrganizationSummary[];
}

export function EmptyOrganizationState({
  organizations,
}: EmptyOrganizationStateProps) {
  const router = useRouter();
  const [activatingId, setActivatingId] = React.useState<string | null>(null);

  async function handleActivate(org: OrganizationSummary) {
    setActivatingId(org.id);
    try {
      const ok = await switchActiveOrganization(org.id, org.name);
      if (ok) {
        router.refresh();
      }
    } finally {
      setActivatingId(null);
    }
  }

  return (
    <div className="px-4 lg:px-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        {organizations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Selecione uma organização</CardTitle>
              <CardDescription>
                Você já faz parte das organizações abaixo. Escolha uma para
                continuar.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {organizations.map((org) => (
                <div
                  key={org.id}
                  className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <IconBuildingStore className="size-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {org.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Papel: {org.role}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleActivate(org)}
                    disabled={activatingId !== null}
                  >
                    {activatingId === org.id ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <IconCheck data-icon="inline-start" />
                    )}
                    Ativar organização
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>
              {organizations.length > 0
                ? "Ou crie uma nova organização"
                : "Cadastre sua primeira padaria"}
            </CardTitle>
            <CardDescription>
              Para gerenciar produtos, fornecedores e orçamentos, é necessário
              ter uma organização ativa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateOrganizationForm submitLabel="Criar e começar" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
