"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type {
  ProductCategoryOption,
  ProductListItem,
} from "@/services/product.service";
import {
  createProductSchema,
  type CreateProductInput,
} from "@/validations/product.schema";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ProductCategoryOption[];
  product?: ProductListItem | null;
  onSuccess: () => void;
  onOpenCategories?: () => void;
}

export function ProductFormDialog({
  open,
  onOpenChange,
  categories,
  product,
  onSuccess,
  onOpenCategories,
}: ProductFormDialogProps) {
  const isEditing = Boolean(product);

  const form = useForm<CreateProductInput>({
    resolver: zodResolver(createProductSchema),
    mode: "onTouched",
    defaultValues: {
      name: product?.name ?? "",
      categoryId: product?.categoryId ?? "",
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        name: product?.name ?? "",
        categoryId: product?.categoryId ?? "",
      });
    }
  }, [open, product, form]);

  async function onSubmit(values: CreateProductInput) {
    const result = product
      ? await updateProductAction({ id: product.id, ...values })
      : await createProductAction(values);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      product
        ? "Produto atualizado com sucesso."
        : "Produto cadastrado com sucesso.",
    );
    onOpenChange(false);
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar produto" : "Novo produto"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações do produto selecionado."
              : "Cadastre um produto para utilizar nas cotações da padaria."}
          </DialogDescription>
        </DialogHeader>

        {categories.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-sm">
            <p className="text-muted-foreground">
              Você precisa cadastrar ao menos uma categoria antes de adicionar
              produtos.
            </p>
            {onOpenCategories && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  onOpenCategories();
                }}
              >
                Cadastrar categoria agora
              </Button>
            )}
          </div>
        ) : (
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
                    <FieldLabel htmlFor="product-name">Nome</FieldLabel>
                    <Input
                      {...field}
                      id="product-name"
                      placeholder="Ex.: Farinha de Trigo 25kg"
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
                name="categoryId"
                control={form.control}
                render={({ field, fieldState }) => {
                  const selectedCategoryName = categories.find(
                    (cat) => cat.id === field.value,
                  )?.name;

                  return (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-category">
                        Categoria
                      </FieldLabel>
                      <Select
                        value={field.value}
                        onValueChange={(value) => field.onChange(value ?? "")}
                      >
                        <SelectTrigger
                          id="product-category"
                          className="w-full"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue>
                            {selectedCategoryName ?? "Selecione uma categoria"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                {isEditing ? "Salvar alterações" : "Cadastrar produto"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
