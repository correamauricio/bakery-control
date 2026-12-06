import { z } from "zod";

export const userRoleValues = ["user", "admin"] as const;
export type UserRole = (typeof userRoleValues)[number];

export const createAdminUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(100, "O nome deve ter no máximo 100 caracteres."),
  email: z.email("Informe um e-mail válido.").trim(),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
  role: z.enum(userRoleValues, {
    error: "Selecione um papel válido.",
  }),
});

export const setUserRoleSchema = z.object({
  userId: z.string().min(1, "ID de usuário inválido."),
  role: z.enum(userRoleValues, {
    error: "Selecione um papel válido.",
  }),
});

export const banUserSchema = z.object({
  userId: z.string().min(1, "ID de usuário inválido."),
  banReason: z
    .string()
    .trim()
    .max(250, "O motivo deve ter no máximo 250 caracteres.")
    .optional(),
});

export const adminUserIdSchema = z.object({
  userId: z.string().min(1, "ID de usuário inválido."),
});

export type CreateAdminUserInput = z.infer<typeof createAdminUserSchema>;
export type SetUserRoleInput = z.infer<typeof setUserRoleSchema>;
export type BanUserInput = z.infer<typeof banUserSchema>;
export type AdminUserIdInput = z.infer<typeof adminUserIdSchema>;
