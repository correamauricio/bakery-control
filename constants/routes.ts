export const ROUTES = {
  auth: {
    signUp: "/sign-up",
    signIn: "/sign-in",
  },
  home: "/dashboard",
  quotations: {
    list: "/quotations",
    new: "/quotations/new",
    detail: (id: number) => `/quotations/${id}`,
  },
  admin: "/admin",
};
