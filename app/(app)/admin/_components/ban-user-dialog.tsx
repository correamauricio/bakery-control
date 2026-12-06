"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { banUserAction } from "@/actions/admin.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { AdminUserItem } from "@/services/admin.service";
import { banUserSchema, type BanUserInput } from "@/validations/admin.schema";

interface BanUserDialogProps {
  user: AdminUserItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BanUserDialog({
  user,
  open,
  onOpenChange,
}: BanUserDialogProps) {
  const router = useRouter();

  const form = useForm<BanUserInput>({
    resolver: zodResolver(banUserSchema),
    mode: "onTouched",
    defaultValues: {
      userId: user?.id ?? "",
      banReason: "",
    },
  });

  React.useEffect(() => {
    if (open && user) {
      form.reset({
        userId: user.id,
        banReason: "",
      });
    }
  }, [open, user, form]);

  async function onSubmit(values: BanUserInput) {
    const result = await banUserAction(values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Usuário banido com sucesso.");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Banir usuário</DialogTitle>
          <DialogDescription>
            O usuário{" "}
            <span className="font-medium text-foreground">{user?.name}</span>{" "}
            perderá acesso à plataforma imediatamente.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <Controller
            name="banReason"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ban-reason">Motivo (opcional)</FieldLabel>
                <Textarea
                  {...field}
                  id="ban-reason"
                  placeholder="Informe o motivo da suspensão..."
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={form.formState.isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && (
                <Spinner data-icon="inline-start" />
              )}
              Confirmar banimento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
