import { defineRelations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
  varchar,
  uniqueIndex,
  uuid,
  numeric,
  pgEnum,
} from "drizzle-orm/pg-core";

// ==========================================
// Better Auth
// ==========================================

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  role: text("role"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    activeOrganizationId: text("active_organization_id"),
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const organization = pgTable("organization", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logo: text("logo"),
  createdAt: timestamp("created_at").notNull(),
  metadata: text("metadata"),
});

export const member = pgTable(
  "member",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").default("member").notNull(),
    createdAt: timestamp("created_at").notNull(),
  },
  (table) => [
    index("member_organizationId_idx").on(table.organizationId),
    index("member_userId_idx").on(table.userId),
  ],
);

export const invitation = pgTable(
  "invitation",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    role: text("role"),
    status: text("status").default("pending").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    inviterId: text("inviter_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("invitation_organizationId_idx").on(table.organizationId),
    index("invitation_email_idx").on(table.email),
  ],
);

// ==========================================
// Domínio
// ==========================================

export const productUnit = pgEnum("product_unit", ["ml", "l", "g", "kg", "un"]);

export const productCategory = pgTable(
  "product_category",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("product_category_org_name_idx").on(
      table.organizationId,
      table.name,
    ),
    index("product_category_user_id_idx").on(table.userId),
  ],
);

export const product = pgTable(
  "product",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => productCategory.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("product_organization_id_idx").on(table.organizationId),
    index("product_category_id_idx").on(table.categoryId),
    index("product_user_id_idx").on(table.userId),
  ],
);

export const supplier = pgTable(
  "supplier",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("supplier_org_phone_idx").on(table.organizationId, table.phone),
    index("supplier_user_id_idx").on(table.userId),
  ],
);

export const quotationStatus = pgEnum("quotation_status", [
  "draft",
  "open",
  "done",
  "canceled",
]);

export const quotation = pgTable(
  "quotation",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    status: quotationStatus("status").default("draft").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("quotation_organization_id_idx").on(table.organizationId),
    index("quotation_user_id_idx").on(table.userId),
  ],
);

export const quotationSupplierRequest = pgTable(
  "quotation_supplier_request",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotation.id, { onDelete: "cascade" }),
    supplierId: uuid("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "restrict" }),
    sent: boolean("sent").default(false).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("quotation_supplier_request_idx").on(
      table.quotationId,
      table.supplierId,
    ),
    index("quotation_supplier_request_supplier_id_idx").on(table.supplierId),
  ],
);

export const requestedItem = pgTable(
  "requested_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotation.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "restrict" }),
    quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull(),
    unit: productUnit("unit").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("requested_item_quotation_id_idx").on(table.quotationId),
    index("requested_item_product_id_idx").on(table.productId),
  ],
);

// ==========================================
// Relations
// ==========================================

export const relations = defineRelations(
  {
    user,
    session,
    account,
    verification,
    organization,
    member,
    invitation,
    productCategory,
    product,
    supplier,
    quotation,
    quotationSupplierRequest,
    requestedItem,
  },
  (r) => ({
    user: {
      sessions: r.many.session({
        from: r.user.id,
        to: r.session.userId,
      }),
      accounts: r.many.account({
        from: r.user.id,
        to: r.account.userId,
      }),
      members: r.many.member({
        from: r.user.id,
        to: r.member.userId,
      }),
      invitations: r.many.invitation({
        from: r.user.id,
        to: r.invitation.inviterId,
      }),
      productCategories: r.many.productCategory({
        from: r.user.id,
        to: r.productCategory.userId,
      }),
      products: r.many.product({
        from: r.user.id,
        to: r.product.userId,
      }),
      suppliers: r.many.supplier({
        from: r.user.id,
        to: r.supplier.userId,
      }),
      quotations: r.many.quotation({
        from: r.user.id,
        to: r.quotation.userId,
      }),
    },
    session: {
      user: r.one.user({
        from: r.session.userId,
        to: r.user.id,
      }),
    },
    account: {
      user: r.one.user({
        from: r.account.userId,
        to: r.user.id,
      }),
    },
    organization: {
      members: r.many.member({
        from: r.organization.id,
        to: r.member.organizationId,
      }),
      invitations: r.many.invitation({
        from: r.organization.id,
        to: r.invitation.organizationId,
      }),
      productCategories: r.many.productCategory({
        from: r.organization.id,
        to: r.productCategory.organizationId,
      }),
      products: r.many.product({
        from: r.organization.id,
        to: r.product.organizationId,
      }),
      suppliers: r.many.supplier({
        from: r.organization.id,
        to: r.supplier.organizationId,
      }),
      quotations: r.many.quotation({
        from: r.organization.id,
        to: r.quotation.organizationId,
      }),
    },
    member: {
      organization: r.one.organization({
        from: r.member.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.member.userId,
        to: r.user.id,
      }),
    },
    invitation: {
      organization: r.one.organization({
        from: r.invitation.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.invitation.inviterId,
        to: r.user.id,
      }),
    },
    productCategory: {
      organization: r.one.organization({
        from: r.productCategory.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.productCategory.userId,
        to: r.user.id,
      }),
      products: r.many.product({
        from: r.productCategory.id,
        to: r.product.categoryId,
      }),
    },
    product: {
      organization: r.one.organization({
        from: r.product.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.product.userId,
        to: r.user.id,
      }),
      category: r.one.productCategory({
        from: r.product.categoryId,
        to: r.productCategory.id,
      }),
      requestedItems: r.many.requestedItem({
        from: r.product.id,
        to: r.requestedItem.productId,
      }),
    },
    supplier: {
      organization: r.one.organization({
        from: r.supplier.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.supplier.userId,
        to: r.user.id,
      }),
      quotationRequests: r.many.quotationSupplierRequest({
        from: r.supplier.id,
        to: r.quotationSupplierRequest.supplierId,
      }),
    },
    quotation: {
      organization: r.one.organization({
        from: r.quotation.organizationId,
        to: r.organization.id,
      }),
      user: r.one.user({
        from: r.quotation.userId,
        to: r.user.id,
      }),
      supplierRequests: r.many.quotationSupplierRequest({
        from: r.quotation.id,
        to: r.quotationSupplierRequest.quotationId,
      }),
      requestedItems: r.many.requestedItem({
        from: r.quotation.id,
        to: r.requestedItem.quotationId,
      }),
    },
    quotationSupplierRequest: {
      quotation: r.one.quotation({
        from: r.quotationSupplierRequest.quotationId,
        to: r.quotation.id,
      }),
      supplier: r.one.supplier({
        from: r.quotationSupplierRequest.supplierId,
        to: r.supplier.id,
      }),
    },
    requestedItem: {
      quotation: r.one.quotation({
        from: r.requestedItem.quotationId,
        to: r.quotation.id,
      }),
      product: r.one.product({
        from: r.requestedItem.productId,
        to: r.product.id,
      }),
    },
  }),
);
