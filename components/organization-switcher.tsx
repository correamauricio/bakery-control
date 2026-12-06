"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconBuildingStore,
  IconCheck,
  IconPlus,
  IconSelector,
} from "@tabler/icons-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth/auth-client";
import type { OrganizationSummary } from "@/services/organization.service";
import {
  createOrganizationSchema,
  slugifyOrganizationName,
  type CreateOrganizationInput,
} from "@/validations/organization.schema";

export async function switchActiveOrganization(
  organizationId: string,
  organizationName?: string,
): Promise<boolean> {
  const { error } = await authClient.organization.setActive({
    organizationId,
  });

  if (error) {
    toast.error(error.message || "Não foi possível selecionar a organização.");
    return false;
  }

  toast.success(
    organizationName
      ? `Organização "${organizationName}" selecionada.`
      : "Organização selecionada.",
  );
  return true;
}

interface CreateOrganizationFormProps {
  submitLabel?: string;
  onCancel?: () => void;
  onCreated?: () => void;
}

export function CreateOrganizationForm({
  submitLabel = "Criar organização",
  onCancel,
  onCreated,
}: CreateOrganizationFormProps) {
  const router = useRouter();
  const form = useForm<CreateOrganizationInput>({
    resolver: zodResolver(createOrganizationSchema),
    mode: "onTouched",
    defaultValues: { name: "" },
  });

  async function onSubmit(values: CreateOrganizationInput) {
    const slug = slugifyOrganizationName(values.name);
    const { data, error } = await authClient.organization.create({
      name: values.name,
      slug,
    });

    if (error || !data) {
      toast.error(error?.message || "Não foi possível criar a organização.");
      return;
    }

    await authClient.organization.setActive({
      organizationId: data.id,
    });

    toast.success(`Organização "${data.name}" criada com sucesso.`);
    form.reset({ name: "" });
    onCreated?.();
    router.refresh();
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="organization-name">
              Nome da padaria / organização
            </FieldLabel>
            <Input
              {...field}
              id="organization-name"
              placeholder="Ex.: Padaria Vó Maria — Matriz"
              aria-invalid={fieldState.invalid}
              autoComplete="off"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {onCancel ? (
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && (
              <Spinner data-icon="inline-start" />
            )}
            {submitLabel}
          </Button>
        </DialogFooter>
      ) : (
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Spinner data-icon="inline-start" />}
          {submitLabel}
        </Button>
      )}
    </form>
  );
}

interface OrganizationSwitcherProps {
  organizations: OrganizationSummary[];
  activeOrganizationId?: string | null;
}

export function OrganizationSwitcher({
  organizations,
  activeOrganizationId,
}: OrganizationSwitcherProps) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isSwitching, setIsSwitching] = React.useState(false);

  const activeOrg =
    organizations.find((org) => org.id === activeOrganizationId) ?? null;

  async function handleSelect(org: OrganizationSummary) {
    if (org.id === activeOrganizationId || isSwitching) return;

    setIsSwitching(true);
    try {
      const ok = await switchActiveOrganization(org.id, org.name);
      if (ok) {
        router.refresh();
      }
    } finally {
      setIsSwitching(false);
    }
  }

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="aria-expanded:bg-muted"
                  disabled={isSwitching}
                />
              }
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <IconBuildingStore className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {activeOrg ? activeOrg.name : "Selecionar padaria"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {activeOrg ? "Organização ativa" : "Nenhuma ativa"}
                </span>
              </div>
              {isSwitching ? (
                <Spinner className="ml-auto size-4" />
              ) : (
                <IconSelector className="ml-auto size-4 text-muted-foreground" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="min-w-60"
              side={isMobile ? "bottom" : "right"}
              align="start"
              sideOffset={4}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel>Suas organizações</DropdownMenuLabel>
                {organizations.length === 0 ? (
                  <DropdownMenuItem disabled>
                    Nenhuma organização cadastrada
                  </DropdownMenuItem>
                ) : (
                  organizations.map((org) => (
                    <DropdownMenuItem
                      key={org.id}
                      onClick={() => void handleSelect(org)}
                    >
                      <IconBuildingStore />
                      <span className="flex-1 truncate">{org.name}</span>
                      {org.id === activeOrganizationId && (
                        <IconCheck className="ml-auto size-4" />
                      )}
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDialogOpen(true)}>
                <IconPlus />
                Nova organização
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nova organização</DialogTitle>
            <DialogDescription>
              Crie uma nova padaria ou unidade para gerenciar produtos,
              fornecedores e cotações de forma isolada.
            </DialogDescription>
          </DialogHeader>
          <CreateOrganizationForm
            onCancel={() => setDialogOpen(false)}
            onCreated={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
