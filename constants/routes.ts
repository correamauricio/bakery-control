export const ROUTES = {
  home: "/dashboard",
  quotations: {
    list: "/quotations",
    new: "/quotations/new",
    detail: (id: number) => `/quotations/${id}`,
  },
};
