"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  IconBan,
  IconCheck,
  IconDots,
  IconPlus,
  IconSearch,
  IconShield,
  IconTrash,
  IconUser,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { setUserRoleAction, unbanUserAction } from "@/actions/admin.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateBR } from "@/lib/formatters";
import type { AdminUserItem } from "@/services/admin.service";
import type { UserRole } from "@/validations/admin.schema";
import { BanUserDialog } from "./ban-user-dialog";
import { CreateUserDialog } from "./create-user-dialog";
import { DeleteUserDialog } from "./delete-user-dialog";

interface UsersTableProps {
  users: AdminUserItem[];
  currentUserId: string;
}

const ROLE_FILTER_LABELS: Record<string, string> = {
  all: "Todos os papéis",
  admin: "Administradores",
  user: "Usuários",
};

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [pendingUserId, setPendingUserId] = React.useState<string | null>(null);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [userToBan, setUserToBan] = React.useState<AdminUserItem | null>(null);
  const [userToDelete, setUserToDelete] = React.useState<AdminUserItem | null>(
    null,
  );

  const filteredUsers = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
      );
    });
  }, [users, search, roleFilter]);

  async function handleRoleChange(userId: string, nextRole: UserRole) {
    setPendingUserId(userId);
    try {
      const result = await setUserRoleAction({ userId, role: nextRole });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        nextRole === "admin"
          ? "Usuário promovido a administrador."
          : "Permissão alterada para usuário padrão.",
      );
      router.refresh();
    } finally {
      setPendingUserId(null);
    }
  }

  async function handleUnban(userId: string) {
    setPendingUserId(userId);
    try {
      const result = await unbanUserAction(userId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Banimento removido com sucesso.");
      router.refresh();
    } finally {
      setPendingUserId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-8"
            />
          </div>

          <Select
            value={roleFilter}
            onValueChange={(value) => {
              if (value) setRoleFilter(value);
            }}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue>{ROLE_FILTER_LABELS[roleFilter]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os papéis</SelectItem>
              <SelectItem value="admin">Administradores</SelectItem>
              <SelectItem value="user">Usuários</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
          <span className="text-sm text-muted-foreground">
            {filteredUsers.length}{" "}
            {filteredUsers.length === 1 ? "usuário" : "usuários"}
          </span>
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <IconPlus data-icon="inline-start" />
            Novo usuário
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((item) => {
                const isSelf = item.id === currentUserId;
                const isRowPending = pendingUserId === item.id;
                const isAdmin = item.role === "admin";

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {item.name}
                          </span>
                          {isSelf && <Badge variant="outline">Você</Badge>}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {item.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={isAdmin ? "default" : "secondary"}>
                        {isAdmin ? "Administrador" : "Usuário"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <Badge
                          variant={item.banned ? "destructive" : "outline"}
                        >
                          {item.banned ? "Banido" : "Ativo"}
                        </Badge>
                        {item.banned && item.banReason && (
                          <span className="max-w-48 truncate text-xs text-muted-foreground">
                            {item.banReason}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateBR(item.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      {isRowPending ? (
                        <div className="inline-flex size-8 items-center justify-center">
                          <Spinner className="size-4" />
                        </div>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                className="size-8 p-0"
                                disabled={isSelf}
                                aria-label={`Ações para ${item.name}`}
                              />
                            }
                          >
                            <span className="sr-only">Abrir menu</span>
                            <IconDots className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Permissões</DropdownMenuLabel>
                              {isAdmin ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    void handleRoleChange(item.id, "user")
                                  }
                                >
                                  <IconUser />
                                  Rebaixar para Usuário
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    void handleRoleChange(item.id, "admin")
                                  }
                                >
                                  <IconShield />
                                  Promover a Admin
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              {item.banned ? (
                                <DropdownMenuItem
                                  onClick={() => void handleUnban(item.id)}
                                >
                                  <IconCheck />
                                  Remover banimento
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => setUserToBan(item)}
                                >
                                  <IconBan />
                                  Banir usuário
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setUserToDelete(item)}
                              >
                                <IconTrash />
                                Excluir usuário
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />

      <BanUserDialog
        user={userToBan}
        open={Boolean(userToBan)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setUserToBan(null);
        }}
      />

      <DeleteUserDialog
        user={userToDelete}
        open={Boolean(userToDelete)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setUserToDelete(null);
        }}
      />
    </div>
  );
}
