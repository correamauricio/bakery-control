import type { auth } from "@/lib/auth/auth";

// Tipo completo da sessão e do usuário inferido pelo Better Auth
export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];

// Opcional: subconjunto enxuto para componentes visuais puramente presentacionais
// (ex.: navbar, avatar, dropdown) que não precisam de todos os campos de auth
export type UserProfileProps = Pick<
  AuthUser,
  "id" | "name" | "email" | "image" | "role"
>;
