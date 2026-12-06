"use client";

import * as React from "react";
import { toast } from "sonner";

import { deleteQuotationAction } from "@/actions/quotation.actions";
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

interface DeleteQuotationDialogProps {
  quotation: { id: string; title: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DeleteQuotationDialog({
  quotation,
  open,
  onOpenChange,
  onSuccess,
}: DeleteQuotationDialogProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleConfirm() {
    if (!quotation) return;

    setIsDeleting(true);
    try {
      const result = await deleteQuotationAction(quotation.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Orçamento excluído com sucesso.");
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
          <AlertDialogTitle>Excluir orçamento</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o orçamento{" "}
            <span className="font-medium text-foreground">
              {quotation?.title}
            </span>
            ? Todos os itens e registros de envio vinculados serão removidos.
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
