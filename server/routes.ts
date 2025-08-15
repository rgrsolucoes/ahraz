import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { 
  insertCompanySchema, 
  insertUserSchema,
  insertPropertySchema,
  insertCropTypeSchema,
  insertCropVarietySchema,
  insertHarvestSchema,
  insertFieldPlotSchema,
  insertAgricultureActivitySchema,
  insertLivestockRecordSchema,
  insertManufacturingProductSchema,
  insertSaleSchema,
  insertAccountsReceivableSchema,
  insertAccountsPayableSchema,
  insertCashFlowSchema,
  insertSupplySchema,
  insertSupplyConsumptionSchema,
  insertMachinerySchema,
  insertMachineryMaintenanceSchema,
} from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";

interface AuthRequest extends Request {
  user?: {
    id: string;
    companyId: string;
    role: string;
  };
}

// Authentication middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  console.log('Auth middleware - header:', authHeader);
  console.log('Auth middleware - token:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');

  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    console.log('Token decoded successfully:', { userId: decoded.userId, companyId: decoded.companyId });
    
    const user = await storage.getUser(decoded.userId);
    console.log('User found:', user ? { id: user.id, companyId: user.companyId } : 'NO USER');
    
    if (!user) {
      console.log('User not found for token');
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = {
      id: user.id,
      companyId: user.companyId,
      role: user.role
    };
    console.log('Auth successful, user context set:', req.user);
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Company registration
  app.post('/api/companies', async (req, res) => {
    try {
      const { company: companyData, admin: adminData } = req.body;
      
      // Validate company data
      const validatedCompany = insertCompanySchema.parse(companyData);
      
      // Create company
      const company = await storage.createCompany(validatedCompany);
      
      // Hash admin password
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      
      // Create admin user
      const adminUser = await storage.createUser({
        companyId: company.id,
        name: adminData.name,
        email: adminData.email,
        password: hashedPassword,
        role: 'admin'
      });

      // Generate JWT token
      const token = jwt.sign(
        { userId: adminUser.id, companyId: company.id, role: adminUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'Company and admin user created successfully',
        company,
        user: { ...adminUser, password: undefined },
        token
      });
    } catch (error) {
      console.error('Company registration error:', error);
      res.status(400).json({ message: 'Invalid data provided' });
    }
  });

  // User login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
      }

      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, companyId: user.companyId, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login successful',
        user: { ...user, password: undefined },
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  });

  // Get current user
  app.get('/api/auth/user', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const company = await storage.getCompany(user.companyId);
      
      res.json({
        user: { ...user, password: undefined },
        company
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Failed to get user data' });
    }
  });

  // Properties routes
  app.get('/api/properties', authenticateToken, async (req: any, res) => {
    try {
      const properties = await storage.getProperties(req.user.companyId);
      res.json(properties);
    } catch (error) {
      console.error('Get properties error:', error);
      res.status(500).json({ message: 'Failed to get properties' });
    }
  });

  app.post('/api/properties', authenticateToken, async (req: any, res) => {
    try {
      const propertyData = insertPropertySchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const property = await storage.createProperty(propertyData);
      res.status(201).json(property);
    } catch (error) {
      console.error('Create property error:', error);
      res.status(400).json({ message: 'Invalid property data' });
    }
  });

  app.put('/api/properties/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Validate the update data with the same schema used for creation
      const updateData = insertPropertySchema.omit({ companyId: true }).parse(req.body);
      
      const property = await storage.updateProperty(id, req.user.companyId, updateData);
      res.json(property);
    } catch (error) {
      console.error('Update property error:', error);
      if (error.name === 'ZodError') {
        res.status(400).json({ message: 'Invalid property data', errors: error.errors });
      } else {
        res.status(400).json({ message: 'Failed to update property' });
      }
    }
  });

  app.delete('/api/properties/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteProperty(id, req.user.companyId);
      res.status(204).send();
    } catch (error) {
      console.error('Delete property error:', error);
      res.status(400).json({ message: 'Failed to delete property' });
    }
  });

  // Agriculture routes
  app.get('/api/agriculture', authenticateToken, async (req: any, res) => {
    try {
      const activities = await storage.getAgricultureActivities(req.user.companyId);
      res.json(activities);
    } catch (error) {
      console.error('Get agriculture activities error:', error);
      res.status(500).json({ message: 'Failed to get agriculture activities' });
    }
  });

  app.post('/api/agriculture', authenticateToken, async (req: any, res) => {
    try {
      const activityData = insertAgricultureActivitySchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const activity = await storage.createAgricultureActivity(activityData);
      res.status(201).json(activity);
    } catch (error) {
      console.error('Create agriculture activity error:', error);
      res.status(400).json({ message: 'Invalid activity data' });
    }
  });

  // Crop Types routes
  app.get('/api/crop-types', authenticateToken, async (req: any, res) => {
    try {
      const cropTypes = await storage.getCropTypes(req.user.companyId);
      res.json(cropTypes);
    } catch (error) {
      console.error('Get crop types error:', error);
      res.status(500).json({ message: 'Failed to get crop types' });
    }
  });

  app.post('/api/crop-types', authenticateToken, async (req: any, res) => {
    try {
      console.log('Creating crop type with data:', req.body);
      console.log('User context:', req.user);
      
      const cropTypeData = insertCropTypeSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      console.log('Parsed crop type data:', cropTypeData);
      
      const cropType = await storage.createCropType(cropTypeData);
      console.log('Created crop type:', cropType);
      
      res.status(201).json(cropType);
    } catch (error) {
      console.error('Create crop type error:', error);
      res.status(400).json({ message: 'Invalid crop type data', error: error.message });
    }
  });

  app.put('/api/crop-types/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const cropTypeData = insertCropTypeSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const cropType = await storage.updateCropType(id, cropTypeData);
      res.json(cropType);
    } catch (error) {
      console.error('Update crop type error:', error);
      res.status(400).json({ message: 'Invalid crop type data' });
    }
  });

  app.delete('/api/crop-types/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCropType(id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete crop type error:', error);
      res.status(500).json({ message: 'Failed to delete crop type' });
    }
  });

  // Crop Varieties routes
  app.get('/api/crop-varieties', authenticateToken, async (req: any, res) => {
    try {
      const cropVarieties = await storage.getCropVarieties(req.user.companyId);
      res.json(cropVarieties);
    } catch (error) {
      console.error('Get crop varieties error:', error);
      res.status(500).json({ message: 'Failed to get crop varieties' });
    }
  });

  app.post('/api/crop-varieties', authenticateToken, async (req: any, res) => {
    try {
      // Convert cycleTime to number if it's a string
      const bodyWithNumbers = {
        ...req.body,
        cycleTime: req.body.cycleTime ? parseInt(req.body.cycleTime, 10) : undefined
      };
      const cropVarietyData = insertCropVarietySchema.parse({
        ...bodyWithNumbers,
        companyId: req.user.companyId
      });
      
      const cropVariety = await storage.createCropVariety(cropVarietyData);
      res.status(201).json(cropVariety);
    } catch (error) {
      console.error('Create crop variety error:', error);
      res.status(400).json({ message: 'Invalid crop variety data' });
    }
  });

  app.put('/api/crop-varieties/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      // Convert cycleTime to number if it's a string
      const bodyWithNumbers = {
        ...req.body,
        cycleTime: req.body.cycleTime ? parseInt(req.body.cycleTime, 10) : undefined
      };
      const cropVarietyData = insertCropVarietySchema.parse({
        ...bodyWithNumbers,
        companyId: req.user.companyId
      });
      
      const cropVariety = await storage.updateCropVariety(id, cropVarietyData);
      res.json(cropVariety);
    } catch (error) {
      console.error('Update crop variety error:', error);
      res.status(400).json({ message: 'Invalid crop variety data' });
    }
  });

  app.delete('/api/crop-varieties/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCropVariety(id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete crop variety error:', error);
      res.status(500).json({ message: 'Failed to delete crop variety' });
    }
  });

  // Harvests routes
  app.get('/api/harvests', authenticateToken, async (req: any, res) => {
    try {
      const harvests = await storage.getHarvests(req.user.companyId);
      res.json(harvests);
    } catch (error) {
      console.error('Get harvests error:', error);
      res.status(500).json({ message: 'Failed to get harvests' });
    }
  });

  app.post('/api/harvests', authenticateToken, async (req: any, res) => {
    try {
      // Convert string dates to Date objects before parsing
      const bodyWithDates = {
        ...req.body,
        startDate: new Date(req.body.startDate),
        endDate: new Date(req.body.endDate)
      };
      const harvestData = insertHarvestSchema.parse({
        ...bodyWithDates,
        companyId: req.user.companyId
      });
      
      const harvest = await storage.createHarvest(harvestData);
      res.status(201).json(harvest);
    } catch (error) {
      console.error('Create harvest error:', error);
      res.status(400).json({ message: 'Invalid harvest data' });
    }
  });

  app.put('/api/harvests/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      // Convert string dates to Date objects before parsing
      const bodyWithDates = {
        ...req.body,
        startDate: new Date(req.body.startDate),
        endDate: new Date(req.body.endDate)
      };
      const harvestData = insertHarvestSchema.parse({
        ...bodyWithDates,
        companyId: req.user.companyId
      });
      
      const harvest = await storage.updateHarvest(id, harvestData);
      res.json(harvest);
    } catch (error) {
      console.error('Update harvest error:', error);
      res.status(400).json({ message: 'Invalid harvest data' });
    }
  });

  app.delete('/api/harvests/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteHarvest(id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete harvest error:', error);
      res.status(500).json({ message: 'Failed to delete harvest' });
    }
  });

  // Field Plots routes
  app.get('/api/field-plots', authenticateToken, async (req: any, res) => {
    try {
      const fieldPlots = await storage.getFieldPlots(req.user.companyId);
      res.json(fieldPlots);
    } catch (error) {
      console.error('Get field plots error:', error);
      res.status(500).json({ message: 'Failed to get field plots' });
    }
  });

  app.post('/api/field-plots', authenticateToken, async (req: any, res) => {
    try {
      const fieldPlotData = insertFieldPlotSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const fieldPlot = await storage.createFieldPlot(fieldPlotData);
      res.status(201).json(fieldPlot);
    } catch (error) {
      console.error('Create field plot error:', error);
      res.status(400).json({ message: 'Invalid field plot data' });
    }
  });

  app.put('/api/field-plots/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const fieldPlotData = insertFieldPlotSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const fieldPlot = await storage.updateFieldPlot(id, fieldPlotData);
      res.json(fieldPlot);
    } catch (error) {
      console.error('Update field plot error:', error);
      res.status(400).json({ message: 'Invalid field plot data' });
    }
  });

  app.delete('/api/field-plots/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFieldPlot(id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete field plot error:', error);
      res.status(500).json({ message: 'Failed to delete field plot' });
    }
  });

  // Livestock routes
  app.get('/api/livestock', authenticateToken, async (req: any, res) => {
    try {
      const records = await storage.getLivestockRecords(req.user.companyId);
      res.json(records);
    } catch (error) {
      console.error('Get livestock records error:', error);
      res.status(500).json({ message: 'Failed to get livestock records' });
    }
  });

  app.post('/api/livestock', authenticateToken, async (req: any, res) => {
    try {
      const recordData = insertLivestockRecordSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const record = await storage.createLivestockRecord(recordData);
      res.status(201).json(record);
    } catch (error) {
      console.error('Create livestock record error:', error);
      res.status(400).json({ message: 'Invalid record data' });
    }
  });

  // Manufacturing routes
  app.get('/api/manufacturing', authenticateToken, async (req: any, res) => {
    try {
      const products = await storage.getManufacturingProducts(req.user.companyId);
      res.json(products);
    } catch (error) {
      console.error('Get manufacturing products error:', error);
      res.status(500).json({ message: 'Failed to get manufacturing products' });
    }
  });

  app.post('/api/manufacturing', authenticateToken, async (req: any, res) => {
    try {
      const productData = insertManufacturingProductSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const product = await storage.createManufacturingProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error('Create manufacturing product error:', error);
      res.status(400).json({ message: 'Invalid product data' });
    }
  });

  // Sales routes
  app.get('/api/sales', authenticateToken, async (req: any, res) => {
    try {
      const sales = await storage.getSales(req.user.companyId);
      res.json(sales);
    } catch (error) {
      console.error('Get sales error:', error);
      res.status(500).json({ message: 'Failed to get sales' });
    }
  });

  app.post('/api/sales', authenticateToken, async (req: any, res) => {
    try {
      const saleData = insertSaleSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const sale = await storage.createSale(saleData);
      res.status(201).json(sale);
    } catch (error) {
      console.error('Create sale error:', error);
      res.status(400).json({ message: 'Invalid sale data' });
    }
  });

  // Financial routes
  app.get('/api/financial/receivable', authenticateToken, async (req: any, res) => {
    try {
      const accounts = await storage.getAccountsReceivable(req.user.companyId);
      res.json(accounts);
    } catch (error) {
      console.error('Get accounts receivable error:', error);
      res.status(500).json({ message: 'Failed to get accounts receivable' });
    }
  });

  app.get('/api/financial/payable', authenticateToken, async (req: any, res) => {
    try {
      const accounts = await storage.getAccountsPayable(req.user.companyId);
      res.json(accounts);
    } catch (error) {
      console.error('Get accounts payable error:', error);
      res.status(500).json({ message: 'Failed to get accounts payable' });
    }
  });

  app.get('/api/financial/cashflow', authenticateToken, async (req: any, res) => {
    try {
      const cashFlow = await storage.getCashFlow(req.user.companyId);
      res.json(cashFlow);
    } catch (error) {
      console.error('Get cash flow error:', error);
      res.status(500).json({ message: 'Failed to get cash flow' });
    }
  });

  app.post('/api/financial/cashflow', authenticateToken, async (req: any, res) => {
    try {
      const cashFlowData = insertCashFlowSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const cashFlow = await storage.createCashFlow(cashFlowData);
      res.status(201).json(cashFlow);
    } catch (error) {
      console.error('Create cash flow error:', error);
      res.status(400).json({ message: 'Invalid cash flow data' });
    }
  });

  // Supplies routes
  app.get('/api/supplies', authenticateToken, async (req: any, res) => {
    try {
      const supplies = await storage.getSupplies(req.user.companyId);
      res.json(supplies);
    } catch (error) {
      console.error('Get supplies error:', error);
      res.status(500).json({ message: 'Failed to get supplies' });
    }
  });

  app.post('/api/supplies', authenticateToken, async (req: any, res) => {
    try {
      // Convert and format the data before parsing
      const bodyWithConversions = {
        ...req.body,
        stockQuantity: req.body.stockQuantity ? parseFloat(req.body.stockQuantity.toString()) : 0,
        unitCost: req.body.unitCost ? parseFloat(req.body.unitCost.toString()) : undefined,
        purchaseDate: req.body.purchaseDate ? new Date(req.body.purchaseDate) : undefined,
        companyId: req.user.companyId
      };
      
      const supplyData = insertSupplySchema.parse(bodyWithConversions);
      
      const supply = await storage.createSupply(supplyData);
      res.status(201).json(supply);
    } catch (error) {
      console.error('Create supply error:', error);
      res.status(400).json({ message: 'Invalid supply data', error: error.message });
    }
  });

  app.put('/api/supplies/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      // Convert and format the data before parsing
      const bodyWithConversions = {
        ...req.body,
        stockQuantity: req.body.stockQuantity ? parseFloat(req.body.stockQuantity.toString()) : 0,
        unitCost: req.body.unitCost ? parseFloat(req.body.unitCost.toString()) : undefined,
        purchaseDate: req.body.purchaseDate ? new Date(req.body.purchaseDate) : undefined,
        companyId: req.user.companyId
      };
      
      const supplyData = insertSupplySchema.parse(bodyWithConversions);
      
      const supply = await storage.updateSupply(id, supplyData);
      res.json(supply);
    } catch (error) {
      console.error('Update supply error:', error);
      res.status(400).json({ message: 'Invalid supply data', error: error.message });
    }
  });

  app.delete('/api/supplies/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSupply(id);
      res.status(204).send();
    } catch (error) {
      console.error('Delete supply error:', error);
      res.status(500).json({ message: 'Failed to delete supply' });
    }
  });

  // Machinery routes
  app.get('/api/machinery', authenticateToken, async (req: any, res) => {
    try {
      const machinery = await storage.getMachinery(req.user.companyId);
      res.json(machinery);
    } catch (error) {
      console.error('Get machinery error:', error);
      res.status(500).json({ message: 'Failed to get machinery' });
    }
  });

  app.post('/api/machinery', authenticateToken, async (req: any, res) => {
    try {
      const machineryData = insertMachinerySchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const machinery = await storage.createMachinery(machineryData);
      res.status(201).json(machinery);
    } catch (error) {
      console.error('Create machinery error:', error);
      res.status(400).json({ message: 'Invalid machinery data' });
    }
  });

  app.get('/api/machinery/maintenance', authenticateToken, async (req: any, res) => {
    try {
      const maintenance = await storage.getMachineryMaintenance(req.user.companyId);
      res.json(maintenance);
    } catch (error) {
      console.error('Get machinery maintenance error:', error);
      res.status(500).json({ message: 'Failed to get machinery maintenance' });
    }
  });

  app.post('/api/machinery/maintenance', authenticateToken, async (req: any, res) => {
    try {
      const maintenanceData = insertMachineryMaintenanceSchema.parse({
        ...req.body,
        companyId: req.user.companyId
      });
      
      const maintenance = await storage.createMachineryMaintenance(maintenanceData);
      res.status(201).json(maintenance);
    } catch (error) {
      console.error('Create machinery maintenance error:', error);
      res.status(400).json({ message: 'Invalid maintenance data' });
    }
  });

  // Employee routes
  app.get('/api/employees', authenticateToken, async (req: any, res) => {
    try {
      const employees = await storage.getEmployees(req.user.companyId);
      res.json(employees);
    } catch (error) {
      console.error('Error fetching employees:', error);
      res.status(500).json({ error: 'Failed to fetch employees' });
    }
  });

  app.post('/api/employees', authenticateToken, async (req: any, res) => {
    try {
      const employeeData = {
        ...req.body,
        companyId: req.user.companyId,
      };
      
      const employee = await storage.createEmployee(employeeData);
      res.status(201).json(employee);
    } catch (error) {
      console.error('Error creating employee:', error);
      res.status(500).json({ error: 'Failed to create employee' });
    }
  });

  app.put('/api/employees/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const employee = await storage.updateEmployee(id, req.body);
      res.json(employee);
    } catch (error) {
      console.error('Error updating employee:', error);
      res.status(500).json({ error: 'Failed to update employee' });
    }
  });

  app.delete('/api/employees/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteEmployee(id);
      res.sendStatus(204);
    } catch (error) {
      console.error('Error deleting employee:', error);
      res.status(500).json({ error: 'Failed to delete employee' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
