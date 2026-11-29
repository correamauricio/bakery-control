export const ROUTES = {
    quotations: {
        list: "/quotations",
        new: "/quotations/new",
        detail: (id: number) => `/quotations/${id}`,
    }
}