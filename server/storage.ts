import {
  companies,
  users,
  properties,
  cropTypes,
  cropVarieties,
  harvests,
  fieldPlots,
  employees,
  agricultureActivities,
  livestockRecords,
  manufacturingProducts,
  sales,
  accountsReceivable,
  accountsPayable,
  cashFlow,
  supplies,
  supplyConsumption,
  machinery,
  machineryMaintenance,
  type Company,
  type InsertCompany,
  type User,
  type InsertUser,
  type Property,
  type InsertProperty,
  type Employee,
  type InsertEmployee,
  type CropType,
  type InsertCropType,
  type CropVariety,
  type InsertCropVariety,
  type Harvest,
  type InsertHarvest,
  type FieldPlot,
  type InsertFieldPlot,
  type AgricultureActivity,
  type InsertAgricultureActivity,
  type LivestockRecord,
  type InsertLivestockRecord,
  type ManufacturingProduct,
  type InsertManufacturingProduct,
  type Sale,
  type InsertSale,
  type AccountsReceivable,
  type InsertAccountsReceivable,
  type AccountsPayable,
  type InsertAccountsPayable,
  type CashFlow,
  type InsertCashFlow,
  type Supply,
  type InsertSupply,
  type SupplyConsumption,
  type InsertSupplyConsumption,
  type Machinery,
  type InsertMachinery,
  type MachineryMaintenance,
  type InsertMachineryMaintenance,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Company operations
  createCompany(company: InsertCompany): Promise<Company>;
  getCompany(id: string): Promise<Company | undefined>;

  // User operations
  createUser(user: InsertUser): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsersByCompany(companyId: string): Promise<User[]>;

  // Property operations
  createProperty(property: InsertProperty): Promise<Property>;
  getProperties(companyId: string): Promise<Property[]>;
  getProperty(id: string, companyId: string): Promise<Property | undefined>;
  updateProperty(id: string, companyId: string, updates: Partial<InsertProperty>): Promise<Property>;
  deleteProperty(id: string, companyId: string): Promise<void>;

  // Crop types operations
  createCropType(cropType: InsertCropType): Promise<CropType>;
  getCropTypes(companyId: string): Promise<CropType[]>;
  updateCropType(id: string, updates: InsertCropType): Promise<CropType>;
  deleteCropType(id: string): Promise<void>;

  // Crop varieties operations
  createCropVariety(cropVariety: InsertCropVariety): Promise<CropVariety>;
  getCropVarieties(companyId: string): Promise<CropVariety[]>;
  updateCropVariety(id: string, updates: InsertCropVariety): Promise<CropVariety>;
  deleteCropVariety(id: string): Promise<void>;

  // Harvests operations
  createHarvest(harvest: InsertHarvest): Promise<Harvest>;
  getHarvests(companyId: string): Promise<Harvest[]>;
  updateHarvest(id: string, updates: InsertHarvest): Promise<Harvest>;
  deleteHarvest(id: string): Promise<void>;

  // Employee operations
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  getEmployees(companyId: string): Promise<Employee[]>;
  updateEmployee(id: string, updates: InsertEmployee): Promise<Employee>;
  deleteEmployee(id: string): Promise<void>;

  // Field plots operations
  createFieldPlot(fieldPlot: InsertFieldPlot): Promise<FieldPlot>;
  getFieldPlots(companyId: string): Promise<FieldPlot[]>;
  updateFieldPlot(id: string, updates: InsertFieldPlot): Promise<FieldPlot>;
  deleteFieldPlot(id: string): Promise<void>;

  // Agriculture operations
  createAgricultureActivity(activity: InsertAgricultureActivity): Promise<AgricultureActivity>;
  getAgricultureActivities(companyId: string): Promise<AgricultureActivity[]>;
  updateAgricultureActivity(id: string, companyId: string, updates: Partial<InsertAgricultureActivity>): Promise<AgricultureActivity>;
  deleteAgricultureActivity(id: string, companyId: string): Promise<void>;

  // Livestock operations
  createLivestockRecord(record: InsertLivestockRecord): Promise<LivestockRecord>;
  getLivestockRecords(companyId: string): Promise<LivestockRecord[]>;
  updateLivestockRecord(id: string, companyId: string, updates: Partial<InsertLivestockRecord>): Promise<LivestockRecord>;
  deleteLivestockRecord(id: string, companyId: string): Promise<void>;

  // Manufacturing operations
  createManufacturingProduct(product: InsertManufacturingProduct): Promise<ManufacturingProduct>;
  getManufacturingProducts(companyId: string): Promise<ManufacturingProduct[]>;
  updateManufacturingProduct(id: string, companyId: string, updates: Partial<InsertManufacturingProduct>): Promise<ManufacturingProduct>;
  deleteManufacturingProduct(id: string, companyId: string): Promise<void>;

  // Sales operations
  createSale(sale: InsertSale): Promise<Sale>;
  getSales(companyId: string): Promise<Sale[]>;
  updateSale(id: string, companyId: string, updates: Partial<InsertSale>): Promise<Sale>;
  deleteSale(id: string, companyId: string): Promise<void>;

  // Financial operations
  createAccountsReceivable(account: InsertAccountsReceivable): Promise<AccountsReceivable>;
  getAccountsReceivable(companyId: string): Promise<AccountsReceivable[]>;
  createAccountsPayable(account: InsertAccountsPayable): Promise<AccountsPayable>;
  getAccountsPayable(companyId: string): Promise<AccountsPayable[]>;
  createCashFlow(cashFlow: InsertCashFlow): Promise<CashFlow>;
  getCashFlow(companyId: string): Promise<CashFlow[]>;

  // Supply operations
  createSupply(supply: InsertSupply): Promise<Supply>;
  getSupplies(companyId: string): Promise<Supply[]>;
  updateSupply(id: string, companyId: string, updates: Partial<InsertSupply>): Promise<Supply>;
  deleteSupply(id: string, companyId: string): Promise<void>;
  createSupplyConsumption(consumption: InsertSupplyConsumption): Promise<SupplyConsumption>;
  getSupplyConsumption(companyId: string): Promise<SupplyConsumption[]>;

  // Machinery operations
  createMachinery(machinery: InsertMachinery): Promise<Machinery>;
  getMachinery(companyId: string): Promise<Machinery[]>;
  updateMachinery(id: string, companyId: string, updates: Partial<InsertMachinery>): Promise<Machinery>;
  deleteMachinery(id: string, companyId: string): Promise<void>;
  createMachineryMaintenance(maintenance: InsertMachineryMaintenance): Promise<MachineryMaintenance>;
  getMachineryMaintenance(companyId: string): Promise<MachineryMaintenance[]>;
}

export class DatabaseStorage implements IStorage {
  // Company operations
  async createCompany(companyData: InsertCompany): Promise<Company> {
    const [company] = await db.insert(companies).values(companyData).returning();
    return company;
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  // User operations
  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUsersByCompany(companyId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.companyId, companyId));
  }

  // Property operations
  async createProperty(propertyData: InsertProperty): Promise<Property> {
    const [property] = await db.insert(properties).values(propertyData).returning();
    return property;
  }

  async getProperties(companyId: string): Promise<Property[]> {
    return await db.select().from(properties).where(eq(properties.companyId, companyId)).orderBy(desc(properties.createdAt));
  }

  async getProperty(id: string, companyId: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(and(eq(properties.id, id), eq(properties.companyId, companyId)));
    return property;
  }

  async updateProperty(id: string, companyId: string, updates: Partial<InsertProperty>): Promise<Property> {
    // Filter out undefined values to prevent null constraint violations
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    
    const [property] = await db.update(properties)
      .set({ ...cleanUpdates, updatedAt: new Date() })
      .where(and(eq(properties.id, id), eq(properties.companyId, companyId)))
      .returning();
    return property;
  }

  async deleteProperty(id: string, companyId: string): Promise<void> {
    await db.delete(properties).where(and(eq(properties.id, id), eq(properties.companyId, companyId)));
  }

  // Agriculture operations
  async createAgricultureActivity(activityData: InsertAgricultureActivity): Promise<AgricultureActivity> {
    const [activity] = await db.insert(agricultureActivities).values(activityData).returning();
    return activity;
  }

  async getAgricultureActivities(companyId: string): Promise<AgricultureActivity[]> {
    return await db.select().from(agricultureActivities).where(eq(agricultureActivities.companyId, companyId)).orderBy(desc(agricultureActivities.date));
  }

  async updateAgricultureActivity(id: string, companyId: string, updates: Partial<InsertAgricultureActivity>): Promise<AgricultureActivity> {
    const [activity] = await db.update(agricultureActivities)
      .set(updates)
      .where(and(eq(agricultureActivities.id, id), eq(agricultureActivities.companyId, companyId)))
      .returning();
    return activity;
  }

  async deleteAgricultureActivity(id: string, companyId: string): Promise<void> {
    await db.delete(agricultureActivities).where(and(eq(agricultureActivities.id, id), eq(agricultureActivities.companyId, companyId)));
  }

  // Crop types operations
  async createCropType(cropTypeData: InsertCropType): Promise<CropType> {
    const [cropType] = await db.insert(cropTypes).values(cropTypeData).returning();
    return cropType;
  }

  async getCropTypes(companyId: string): Promise<CropType[]> {
    return await db.select().from(cropTypes).where(eq(cropTypes.companyId, companyId)).orderBy(desc(cropTypes.createdAt));
  }

  async updateCropType(id: string, updates: InsertCropType): Promise<CropType> {
    const [cropType] = await db.update(cropTypes)
      .set(updates)
      .where(eq(cropTypes.id, id))
      .returning();
    return cropType;
  }

  async deleteCropType(id: string): Promise<void> {
    await db.delete(cropTypes).where(eq(cropTypes.id, id));
  }

  // Crop varieties operations
  async createCropVariety(cropVarietyData: InsertCropVariety): Promise<CropVariety> {
    const [cropVariety] = await db.insert(cropVarieties).values(cropVarietyData).returning();
    return cropVariety;
  }

  async getCropVarieties(companyId: string): Promise<CropVariety[]> {
    return await db.select().from(cropVarieties).where(eq(cropVarieties.companyId, companyId)).orderBy(desc(cropVarieties.createdAt));
  }

  async updateCropVariety(id: string, updates: InsertCropVariety): Promise<CropVariety> {
    const [cropVariety] = await db.update(cropVarieties)
      .set(updates)
      .where(eq(cropVarieties.id, id))
      .returning();
    return cropVariety;
  }

  async deleteCropVariety(id: string): Promise<void> {
    await db.delete(cropVarieties).where(eq(cropVarieties.id, id));
  }

  // Harvests operations
  async createHarvest(harvestData: InsertHarvest): Promise<Harvest> {
    const [harvest] = await db.insert(harvests).values(harvestData).returning();
    return harvest;
  }

  async getHarvests(companyId: string): Promise<Harvest[]> {
    return await db.select().from(harvests).where(eq(harvests.companyId, companyId)).orderBy(desc(harvests.startDate));
  }

  async updateHarvest(id: string, updates: InsertHarvest): Promise<Harvest> {
    const [harvest] = await db.update(harvests)
      .set(updates)
      .where(eq(harvests.id, id))
      .returning();
    return harvest;
  }

  async deleteHarvest(id: string): Promise<void> {
    await db.delete(harvests).where(eq(harvests.id, id));
  }

  // Employee operations
  async createEmployee(employeeData: InsertEmployee): Promise<Employee> {
    const [employee] = await db.insert(employees).values(employeeData).returning();
    return employee;
  }

  async getEmployees(companyId: string): Promise<Employee[]> {
    return await db.select().from(employees).where(eq(employees.companyId, companyId)).orderBy(desc(employees.createdAt));
  }

  async updateEmployee(id: string, updates: InsertEmployee): Promise<Employee> {
    const [employee] = await db.update(employees)
      .set(updates)
      .where(eq(employees.id, id))
      .returning();
    return employee;
  }

  async deleteEmployee(id: string): Promise<void> {
    await db.delete(employees).where(eq(employees.id, id));
  }

  // Field plots operations
  async createFieldPlot(fieldPlotData: InsertFieldPlot): Promise<FieldPlot> {
    const [fieldPlot] = await db.insert(fieldPlots).values(fieldPlotData).returning();
    return fieldPlot;
  }

  async getFieldPlots(companyId: string): Promise<FieldPlot[]> {
    return await db.select().from(fieldPlots).where(eq(fieldPlots.companyId, companyId)).orderBy(desc(fieldPlots.createdAt));
  }

  async updateFieldPlot(id: string, updates: InsertFieldPlot): Promise<FieldPlot> {
    const [fieldPlot] = await db.update(fieldPlots)
      .set(updates)
      .where(eq(fieldPlots.id, id))
      .returning();
    return fieldPlot;
  }

  async deleteFieldPlot(id: string): Promise<void> {
    await db.delete(fieldPlots).where(eq(fieldPlots.id, id));
  }

  // Livestock operations
  async createLivestockRecord(recordData: InsertLivestockRecord): Promise<LivestockRecord> {
    const [record] = await db.insert(livestockRecords).values(recordData).returning();
    return record;
  }

  async getLivestockRecords(companyId: string): Promise<LivestockRecord[]> {
    return await db.select().from(livestockRecords).where(eq(livestockRecords.companyId, companyId)).orderBy(desc(livestockRecords.date));
  }

  async updateLivestockRecord(id: string, companyId: string, updates: Partial<InsertLivestockRecord>): Promise<LivestockRecord> {
    const [record] = await db.update(livestockRecords)
      .set(updates)
      .where(and(eq(livestockRecords.id, id), eq(livestockRecords.companyId, companyId)))
      .returning();
    return record;
  }

  async deleteLivestockRecord(id: string, companyId: string): Promise<void> {
    await db.delete(livestockRecords).where(and(eq(livestockRecords.id, id), eq(livestockRecords.companyId, companyId)));
  }

  // Manufacturing operations
  async createManufacturingProduct(productData: InsertManufacturingProduct): Promise<ManufacturingProduct> {
    const [product] = await db.insert(manufacturingProducts).values(productData).returning();
    return product;
  }

  async getManufacturingProducts(companyId: string): Promise<ManufacturingProduct[]> {
    return await db.select().from(manufacturingProducts).where(eq(manufacturingProducts.companyId, companyId)).orderBy(desc(manufacturingProducts.productionDate));
  }

  async updateManufacturingProduct(id: string, companyId: string, updates: Partial<InsertManufacturingProduct>): Promise<ManufacturingProduct> {
    const [product] = await db.update(manufacturingProducts)
      .set(updates)
      .where(and(eq(manufacturingProducts.id, id), eq(manufacturingProducts.companyId, companyId)))
      .returning();
    return product;
  }

  async deleteManufacturingProduct(id: string, companyId: string): Promise<void> {
    await db.delete(manufacturingProducts).where(and(eq(manufacturingProducts.id, id), eq(manufacturingProducts.companyId, companyId)));
  }

  // Sales operations
  async createSale(saleData: InsertSale): Promise<Sale> {
    const [sale] = await db.insert(sales).values(saleData).returning();
    return sale;
  }

  async getSales(companyId: string): Promise<Sale[]> {
    return await db.select().from(sales).where(eq(sales.companyId, companyId)).orderBy(desc(sales.date));
  }

  async updateSale(id: string, companyId: string, updates: Partial<InsertSale>): Promise<Sale> {
    const [sale] = await db.update(sales)
      .set(updates)
      .where(and(eq(sales.id, id), eq(sales.companyId, companyId)))
      .returning();
    return sale;
  }

  async deleteSale(id: string, companyId: string): Promise<void> {
    await db.delete(sales).where(and(eq(sales.id, id), eq(sales.companyId, companyId)));
  }

  // Financial operations
  async createAccountsReceivable(accountData: InsertAccountsReceivable): Promise<AccountsReceivable> {
    const [account] = await db.insert(accountsReceivable).values(accountData).returning();
    return account;
  }

  async getAccountsReceivable(companyId: string): Promise<AccountsReceivable[]> {
    return await db.select().from(accountsReceivable).where(eq(accountsReceivable.companyId, companyId)).orderBy(desc(accountsReceivable.dueDate));
  }

  async createAccountsPayable(accountData: InsertAccountsPayable): Promise<AccountsPayable> {
    const [account] = await db.insert(accountsPayable).values(accountData).returning();
    return account;
  }

  async getAccountsPayable(companyId: string): Promise<AccountsPayable[]> {
    return await db.select().from(accountsPayable).where(eq(accountsPayable.companyId, companyId)).orderBy(desc(accountsPayable.dueDate));
  }

  async createCashFlow(cashFlowData: InsertCashFlow): Promise<CashFlow> {
    const [flow] = await db.insert(cashFlow).values(cashFlowData).returning();
    return flow;
  }

  async getCashFlow(companyId: string): Promise<CashFlow[]> {
    return await db.select().from(cashFlow).where(eq(cashFlow.companyId, companyId)).orderBy(desc(cashFlow.date));
  }

  // Supply operations
  async createSupply(supplyData: InsertSupply): Promise<Supply> {
    const [supply] = await db.insert(supplies).values(supplyData).returning();
    return supply;
  }

  async getSupplies(companyId: string): Promise<Supply[]> {
    return await db.select().from(supplies).where(eq(supplies.companyId, companyId)).orderBy(desc(supplies.createdAt));
  }

  async updateSupply(id: string, companyId: string, updates: Partial<InsertSupply>): Promise<Supply> {
    const [supply] = await db.update(supplies)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(supplies.id, id), eq(supplies.companyId, companyId)))
      .returning();
    return supply;
  }

  async deleteSupply(id: string, companyId: string): Promise<void> {
    await db.delete(supplies).where(and(eq(supplies.id, id), eq(supplies.companyId, companyId)));
  }

  async createSupplyConsumption(consumptionData: InsertSupplyConsumption): Promise<SupplyConsumption> {
    const [consumption] = await db.insert(supplyConsumption).values(consumptionData).returning();
    return consumption;
  }

  async getSupplyConsumption(companyId: string): Promise<SupplyConsumption[]> {
    return await db.select().from(supplyConsumption).where(eq(supplyConsumption.companyId, companyId)).orderBy(desc(supplyConsumption.date));
  }

  // Machinery operations
  async createMachinery(machineryData: InsertMachinery): Promise<Machinery> {
    const [machine] = await db.insert(machinery).values(machineryData).returning();
    return machine;
  }

  async getMachinery(companyId: string): Promise<Machinery[]> {
    return await db.select().from(machinery).where(eq(machinery.companyId, companyId)).orderBy(desc(machinery.createdAt));
  }

  async updateMachinery(id: string, companyId: string, updates: Partial<InsertMachinery>): Promise<Machinery> {
    const [machine] = await db.update(machinery)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(machinery.id, id), eq(machinery.companyId, companyId)))
      .returning();
    return machine;
  }

  async deleteMachinery(id: string, companyId: string): Promise<void> {
    await db.delete(machinery).where(and(eq(machinery.id, id), eq(machinery.companyId, companyId)));
  }

  async createMachineryMaintenance(maintenanceData: InsertMachineryMaintenance): Promise<MachineryMaintenance> {
    const [maintenance] = await db.insert(machineryMaintenance).values(maintenanceData).returning();
    return maintenance;
  }

  async getMachineryMaintenance(companyId: string): Promise<MachineryMaintenance[]> {
    return await db.select().from(machineryMaintenance).where(eq(machineryMaintenance.companyId, companyId)).orderBy(desc(machineryMaintenance.date));
  }
}

export const storage = new DatabaseStorage();
