"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createSupplierAction,
  updateSupplierAction,
} from "@/actions/supplier.actions";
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
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatPhoneBR, normalizePhoneDigits } from "@/lib/formatters";
import type { SupplierListItem } from "@/services/supplier.service";
import {
  createSupplierSchema,
  type CreateSupplierInput,
} from "@/validations/supplier.schema";

interface SupplierFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: SupplierListItem | null;
  onSuccess: () => void;
}

export function SupplierFormDialog({
  open,
  onOpenChange,
  supplier,
  onSuccess,
}: SupplierFormDialogProps) {
  const isEditing = Boolean(supplier);

  const form = useForm<CreateSupplierInput>({
    resolver: zodResolver(createSupplierSchema),
    mode: "onTouched",
    defaultValues: {
      name: supplier?.name ?? "",
      phone: supplier ? formatPhoneBR(supplier.phone) : "",
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        name: supplier?.name ?? "",
        phone: supplier ? formatPhoneBR(supplier.phone) : "",
      });
    }
  }, [open, supplier, form]);

  async function onSubmit(values: CreateSupplierInput) {
    const result = supplier
      ? await updateSupplierAction({ id: supplier.id, ...values })
      : await createSupplierAction(values);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      supplier
        ? "Fornecedor atualizado com sucesso."
        : "Fornecedor cadastrado com sucesso.",
    );
    onOpenChange(false);
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar fornecedor" : "Novo fornecedor"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados de contato do fornecedor."
              : "Cadastre um fornecedor com WhatsApp para enviar pedidos de orçamento."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplier-name">Nome</FieldLabel>
                  <Input
                    {...field}
                    id="supplier-name"
                    placeholder="Ex.: Moinho Paulista Ltda"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="phone"
              control={form.control}
              render={({ field, fieldState }) => {
                const digits = normalizePhoneDigits(field.value);
                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="supplier-phone">
                      Telefone / WhatsApp
                    </FieldLabel>
                    <Input
                      {...field}
                      id="supplier-phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      aria-invalid={fieldState.invalid}
                      autoComplete="tel"
                      onChange={(event) => {
                        const raw = event.target.value;
                        const onlyDigits = normalizePhoneDigits(raw).slice(
                          0,
                          13,
                        );
                        field.onChange(
                          onlyDigits.length >= 10
                            ? formatPhoneBR(onlyDigits)
                            : raw,
                        );
                      }}
                    />
                    <FieldDescription>
                      {digits.length >= 10
                        ? `Número formatado: ${formatPhoneBR(digits)}`
                        : "Informe DDD + número (10 ou 11 dígitos)."}
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                );
              }}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={form.formState.isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && (
                <Spinner data-icon="inline-start" />
              )}
              {isEditing ? "Salvar alterações" : "Cadastrar fornecedor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
