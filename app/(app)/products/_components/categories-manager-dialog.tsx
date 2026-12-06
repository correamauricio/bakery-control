"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconCheck, IconEdit, IconPlus, IconTrash, IconX } from "@tabler/icons-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/actions/product.actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ProductCategoryWithCount } from "@/services/product.service";
import {
  createCategorySchema,
  type CreateCategoryInput,
} from "@/validations/product.schema";

interface CategoriesManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ProductCategoryWithCount[];
  onCategoriesChange: () => void;
}

export function CategoriesManagerDialog({
  open,
  onOpenChange,
  categories,
  onCategoriesChange,
}: CategoriesManagerDialogProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingName, setEditingName] = React.useState("");
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    React.useState<ProductCategoryWithCount | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const form = useForm<CreateCategoryInput>({
    resolver: zodResolver(createCategorySchema),
    mode: "onTouched",
    defaultValues: { name: "" },
  });

  React.useEffect(() => {
    if (!open) {
      form.reset({ name: "" });
      setEditingId(null);
      setEditingName("");
    }
  }, [open, form]);

  async function onCreateSubmit(values: CreateCategoryInput) {
    const result = await createCategoryAction(values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Categoria cadastrada com sucesso.");
    form.reset({ name: "" });
    onCategoriesChange();
  }

  function startEditing(category: ProductCategoryWithCount) {
    setEditingId(category.id);
    setEditingName(category.name);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingName("");
  }

  async function saveEditing(id: string) {
    const parsed = createCategorySchema.safeParse({ name: editingName });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ?? "Nome de categoria inválido.",
      );
      return;
    }

    setIsUpdating(true);
    try {
      const result = await updateCategoryAction({
        id,
        name: parsed.data.name,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Categoria atualizada com sucesso.");
      cancelEditing();
      onCategoriesChange();
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleConfirmDelete() {
    if (!categoryToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteCategoryAction(categoryToDelete.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Categoria excluída com sucesso.");
      setCategoryToDelete(null);
      onCategoriesChange();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Gerenciar categorias</DialogTitle>
            <DialogDescription>
              Organize seus produtos por categoria (ex.: Farináceos, Laticínios,
              Embalagens).
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit(onCreateSubmit)}
            noValidate
            className="flex flex-col gap-2"
          >
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      {...field}
                      placeholder="Nova categoria..."
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                    />
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                      className="shrink-0"
                    >
                      {form.formState.isSubmitting ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <IconPlus data-icon="inline-start" />
                      )}
                      Adicionar
                    </Button>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </form>

          <div className="flex max-h-72 flex-col divide-y overflow-y-auto rounded-lg border">
            {categories.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                Nenhuma categoria cadastrada ainda.
              </div>
            ) : (
              categories.map((category) => {
                const isRowEditing = editingId === category.id;

                return (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5"
                  >
                    {isRowEditing ? (
                      <div className="flex flex-1 items-center gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void saveEditing(category.id);
                            }
                            if (e.key === "Escape") {
                              cancelEditing();
                            }
                          }}
                          autoFocus
                          disabled={isUpdating}
                        />
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="default"
                          onClick={() => void saveEditing(category.id)}
                          disabled={isUpdating}
                          aria-label="Salvar categoria"
                        >
                          {isUpdating ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <IconCheck />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={cancelEditing}
                          disabled={isUpdating}
                          aria-label="Cancelar edição"
                        >
                          <IconX />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-medium text-foreground">
                            {category.name}
                          </span>
                          <Badge variant="secondary">
                            {category.productCount}{" "}
                            {category.productCount === 1
                              ? "produto"
                              : "produtos"}
                          </Badge>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => startEditing(category)}
                            aria-label={`Editar ${category.name}`}
                          >
                            <IconEdit />
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setCategoryToDelete(category)}
                            aria-label={`Excluir ${category.name}`}
                          >
                            <IconTrash />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(categoryToDelete)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setCategoryToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete && categoryToDelete.productCount > 0 ? (
                <>
                  A categoria{" "}
                  <span className="font-medium text-foreground">
                    {categoryToDelete.name}
                  </span>{" "}
                  possui {categoryToDelete.productCount} produto(s) vinculado(s)
                  e não poderá ser excluída até que os produtos sejam movidos ou
                  excluídos.
                </>
              ) : (
                <>
                  Tem certeza que deseja excluir a categoria{" "}
                  <span className="font-medium text-foreground">
                    {categoryToDelete?.name}
                  </span>
                  ?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Spinner data-icon="inline-start" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
