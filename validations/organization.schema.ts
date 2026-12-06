import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome da organização deve ter pelo menos 2 caracteres.")
    .max(80, "O nome da organização deve ter no máximo 80 caracteres."),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;

/**
 * Generates a URL-safe unique slug from an organization display name.
 */
export function slugifyOrganizationName(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const safeBase = base || "padaria";
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${safeBase}-${suffix}`;
}
