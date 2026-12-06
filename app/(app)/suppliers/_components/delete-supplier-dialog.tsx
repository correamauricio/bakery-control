"use client";

import * as React from "react";
import { toast } from "sonner";

import { deleteSupplierAction } from "@/actions/supplier.actions";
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
import { Spinner } from "@/components/ui/spinner";
import type { SupplierListItem } from "@/services/supplier.service";

interface DeleteSupplierDialogProps {
  supplier: SupplierListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DeleteSupplierDialog({
  supplier,
  open,
  onOpenChange,
  onSuccess,
}: DeleteSupplierDialogProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleConfirm() {
    if (!supplier) return;

    setIsDeleting(true);
    try {
      const result = await deleteSupplierAction(supplier.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Fornecedor excluído com sucesso.");
      onOpenChange(false);
      onSuccess();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir fornecedor</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir{" "}
            <span className="font-medium text-foreground">
              {supplier?.name}
            </span>
            ? Esta ação não poderá ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Spinner data-icon="inline-start" />}
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
