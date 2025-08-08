import { sql } from "drizzle-orm";
import { 
  pgTable, 
  varchar, 
  text, 
  timestamp, 
  decimal, 
  integer, 
  boolean, 
  uuid,
  real
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Companies table - main tenant entity
export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }).unique(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).default("user").notNull(), // admin, user
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Properties table
export const properties = pgTable("properties", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // fazenda, sitio, chacara
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  size: decimal("size", { precision: 10, scale: 2 }).notNull(), // hectares
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Crop types table
export const cropTypes = pgTable("crop_types", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Crop varieties table
export const cropVarieties = pgTable("crop_varieties", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  cropTypeId: uuid("crop_type_id").references(() => cropTypes.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  cycleTime: integer("cycle_time"), // days
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Harvests/Seasons table
export const harvests = pgTable("harvests", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status", { length: 20 }).default("planejada").notNull(), // planejada, ativa, finalizada
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Field plots table
export const fieldPlots = pgTable("field_plots", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  propertyId: uuid("property_id").references(() => properties.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  area: decimal("area", { precision: 10, scale: 2 }).notNull(), // hectares
  soilType: varchar("soil_type", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Employees/collaborators table
export const employees = pgTable("employees", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 100 }), // operador, supervisor, técnico
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }), // valor por hora
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Agriculture activities table (updated)
export const agricultureActivities = pgTable("agriculture_activities", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  propertyId: uuid("property_id").references(() => properties.id).notNull(),
  fieldPlotId: uuid("field_plot_id").references(() => fieldPlots.id),
  cropTypeId: uuid("crop_type_id").references(() => cropTypes.id),
  cropVarietyId: uuid("crop_variety_id").references(() => cropVarieties.id),
  harvestId: uuid("harvest_id").references(() => harvests.id),
  employeeId: uuid("employee_id").references(() => employees.id),
  type: varchar("type", { length: 50 }).notNull(), // plantio, cultivo, colheita, irrigacao, aplicacao
  crop: varchar("crop", { length: 100 }).notNull(), // kept for backward compatibility
  date: timestamp("date").notNull(),
  hoursWorked: decimal("hours_worked", { precision: 5, scale: 2 }), // horas trabalhadas
  quantity: decimal("quantity", { precision: 10, scale: 2 }),
  unit: varchar("unit", { length: 20 }), // kg, tons, units, litros
  equipmentUsed: varchar("equipment_used", { length: 255 }),
  inputsUsed: text("inputs_used"), // fertilizantes, defensivos, etc
  cost: decimal("cost", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Livestock records table
export const livestockRecords = pgTable("livestock_records", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  propertyId: uuid("property_id").references(() => properties.id).notNull(),
  date: timestamp("date").notNull(),
  milkQuantity: decimal("milk_quantity", { precision: 8, scale: 2 }), // liters
  animalType: varchar("animal_type", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Manufacturing products table
export const manufacturingProducts = pgTable("manufacturing_products", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 100 }), // queijo, iogurte, etc
  productionDate: timestamp("production_date").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  productionCost: decimal("production_cost", { precision: 10, scale: 2 }),
  stockQuantity: decimal("stock_quantity", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Sales table
export const sales = pgTable("sales", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  productId: uuid("product_id").references(() => manufacturingProducts.id),
  date: timestamp("date").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  customer: varchar("customer", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Accounts receivable table
export const accountsReceivable = pgTable("accounts_receivable", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  saleId: uuid("sale_id").references(() => sales.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  paymentDate: timestamp("payment_date"),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, paid
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Accounts payable table
export const accountsPayable = pgTable("accounts_payable", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  paymentDate: timestamp("payment_date"),
  supplier: varchar("supplier", { length: 255 }),
  category: varchar("category", { length: 100 }),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, paid
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Cash flow table
export const cashFlow = pgTable("cash_flow", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // entrada, saida
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Supplies table
export const supplies = pgTable("supplies", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 100 }), // semente, fertilizante, etc
  stockQuantity: decimal("stock_quantity", { precision: 10, scale: 2 }).default("0"),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }),
  purchaseDate: timestamp("purchase_date"),
  supplier: varchar("supplier", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Supply consumption table
export const supplyConsumption = pgTable("supply_consumption", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  supplyId: uuid("supply_id").references(() => supplies.id).notNull(),
  activityId: uuid("activity_id").references(() => agricultureActivities.id),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  purpose: varchar("purpose", { length: 255 }), // plantio, fabricacao, etc
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Machinery table
export const machinery = pgTable("machinery", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 100 }), // maquina, veiculo
  model: varchar("model", { length: 100 }),
  purchaseDate: timestamp("purchase_date"),
  purchaseValue: decimal("purchase_value", { precision: 12, scale: 2 }),
  status: varchar("status", { length: 50 }).default("active"), // active, maintenance, retired
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Machinery maintenance table
export const machineryMaintenance = pgTable("machinery_maintenance", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: uuid("company_id").references(() => companies.id).notNull(),
  machineryId: uuid("machinery_id").references(() => machinery.id).notNull(),
  date: timestamp("date").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  description: text("description"),
  type: varchar("type", { length: 50 }), // preventiva, corretiva
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const companyRelations = relations(companies, ({ many }) => ({
  users: many(users),
  properties: many(properties),
  agricultureActivities: many(agricultureActivities),
  livestockRecords: many(livestockRecords),
  manufacturingProducts: many(manufacturingProducts),
  sales: many(sales),
  accountsReceivable: many(accountsReceivable),
  accountsPayable: many(accountsPayable),
  cashFlow: many(cashFlow),
  supplies: many(supplies),
  supplyConsumption: many(supplyConsumption),
  machinery: many(machinery),
  machineryMaintenance: many(machineryMaintenance),
}));

export const userRelations = relations(users, ({ one }) => ({
  company: one(companies, {
    fields: [users.companyId],
    references: [companies.id],
  }),
}));

export const propertyRelations = relations(properties, ({ one, many }) => ({
  company: one(companies, {
    fields: [properties.companyId],
    references: [companies.id],
  }),
  agricultureActivities: many(agricultureActivities),
  livestockRecords: many(livestockRecords),
}));

// Insert schemas
export const insertCompanySchema = createInsertSchema(companies).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPropertySchema = createInsertSchema(properties).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  size: z.union([z.string(), z.number()]).transform((val) => {
    if (typeof val === 'string') return val;
    return val.toString();
  }),
  latitude: z.union([z.string(), z.number(), z.null()]).optional().transform((val) => {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') return val;
    return val.toString();
  }),
  longitude: z.union([z.string(), z.number(), z.null()]).optional().transform((val) => {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') return val;
    return val.toString();
  }),
});
export const insertAgricultureActivitySchema = createInsertSchema(agricultureActivities).omit({ id: true, createdAt: true });
export const insertLivestockRecordSchema = createInsertSchema(livestockRecords).omit({ id: true, createdAt: true });
export const insertManufacturingProductSchema = createInsertSchema(manufacturingProducts).omit({ id: true, createdAt: true });
export const insertSaleSchema = createInsertSchema(sales).omit({ id: true, createdAt: true });
export const insertAccountsReceivableSchema = createInsertSchema(accountsReceivable).omit({ id: true, createdAt: true });
export const insertAccountsPayableSchema = createInsertSchema(accountsPayable).omit({ id: true, createdAt: true });
export const insertCashFlowSchema = createInsertSchema(cashFlow).omit({ id: true, createdAt: true });
export const insertSupplySchema = createInsertSchema(supplies).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSupplyConsumptionSchema = createInsertSchema(supplyConsumption).omit({ id: true, createdAt: true });
export const insertMachinerySchema = createInsertSchema(machinery).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMachineryMaintenanceSchema = createInsertSchema(machineryMaintenance).omit({ id: true, createdAt: true });

// New agriculture schemas
export const insertCropTypeSchema = createInsertSchema(cropTypes).omit({ id: true, createdAt: true });
export const insertCropVarietySchema = createInsertSchema(cropVarieties).omit({ id: true, createdAt: true });
export const insertHarvestSchema = createInsertSchema(harvests).omit({ id: true, createdAt: true });
export const insertFieldPlotSchema = createInsertSchema(fieldPlots).omit({ id: true, createdAt: true }).extend({
  area: z.union([z.string(), z.number()]).transform((val) => {
    if (typeof val === 'string') return val;
    return val.toString();
  }),
});
export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true, createdAt: true });

// Types
export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type AgricultureActivity = typeof agricultureActivities.$inferSelect;
export type InsertAgricultureActivity = z.infer<typeof insertAgricultureActivitySchema>;
export type LivestockRecord = typeof livestockRecords.$inferSelect;
export type InsertLivestockRecord = z.infer<typeof insertLivestockRecordSchema>;
export type ManufacturingProduct = typeof manufacturingProducts.$inferSelect;
export type InsertManufacturingProduct = z.infer<typeof insertManufacturingProductSchema>;
export type Sale = typeof sales.$inferSelect;
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type AccountsReceivable = typeof accountsReceivable.$inferSelect;
export type InsertAccountsReceivable = z.infer<typeof insertAccountsReceivableSchema>;
export type AccountsPayable = typeof accountsPayable.$inferSelect;
export type InsertAccountsPayable = z.infer<typeof insertAccountsPayableSchema>;
export type CashFlow = typeof cashFlow.$inferSelect;
export type InsertCashFlow = z.infer<typeof insertCashFlowSchema>;
export type Supply = typeof supplies.$inferSelect;
export type InsertSupply = z.infer<typeof insertSupplySchema>;
export type SupplyConsumption = typeof supplyConsumption.$inferSelect;
export type InsertSupplyConsumption = z.infer<typeof insertSupplyConsumptionSchema>;
export type Machinery = typeof machinery.$inferSelect;
export type InsertMachinery = z.infer<typeof insertMachinerySchema>;
export type MachineryMaintenance = typeof machineryMaintenance.$inferSelect;
export type InsertMachineryMaintenance = z.infer<typeof insertMachineryMaintenanceSchema>;

// New agriculture types
export type CropType = typeof cropTypes.$inferSelect;
export type InsertCropType = z.infer<typeof insertCropTypeSchema>;
export type CropVariety = typeof cropVarieties.$inferSelect;
export type InsertCropVariety = z.infer<typeof insertCropVarietySchema>;
export type Harvest = typeof harvests.$inferSelect;
export type InsertHarvest = z.infer<typeof insertHarvestSchema>;
export type FieldPlot = typeof fieldPlots.$inferSelect;
export type InsertFieldPlot = z.infer<typeof insertFieldPlotSchema>;
