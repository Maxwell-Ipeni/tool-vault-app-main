export interface Tool {
  id: string;
  name: string;
  category: ToolCategory;
  type: string;
  subtype: string;
  serialNumber?: string;
  location: string;
  locationType?: LocationType; // Store, Workshop, Field
  status: ToolStatus;
  totalQuantity: number;
  availableQuantity: number;
  description?: string;
  imageUrl?: string;
  jobCardId?: string; // Reference to associated job card
  lastUpdatedBy?: string; // Storekeeper/Admin
  lastUpdatedAt?: Date;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  department: string;
  email?: string;
  phone?: string;
  isActive: boolean;
  assignedProjects?: string[];
  performanceNotes?: string;
}

export interface Loan {
  id: string;
  toolId: string;
  staffId: string;
  borrowedAt: Date;
  expectedReturnDate: Date;
  returnedAt?: Date;
  quantity: number;
  purpose?: string;
  status: LoanStatus;
  notes?: string;
  jobCardId?: string; // Reference to associated job card
  borrowerRemarks?: string;
  storekeeperRemarks?: string;
  returnBorrowerConfirmation?: boolean;
  returnStorekeeperConfirmation?: boolean;
  damagePhotoUrl?: string; // Optional photo for damaged tools
}

export enum ToolCategory {
  HAND_TOOLS = "Hand Tools",
  POWER_TOOLS = "Power Tools",
  MEASURING_INSTRUMENTS = "Measuring Instruments",
  WELDING_TOOLS = "Welding Tools",
  FABRICATION_TOOLS = "Fabrication Tools",
  PRECISION_INSTRUMENTS = "Precision Instruments",
  SAFETY_EQUIPMENT = "Safety Equipment",
}

export enum ToolStatus {
  AVAILABLE = "Available",
  IN_USE = "In Use",
  MAINTENANCE = "Maintenance",
  OUT_OF_ORDER = "Out of Order",
  RETIRED = "Retired",
}

export enum LoanStatus {
  ACTIVE = "Active",
  RETURNED = "Returned",
  OVERDUE = "Overdue",
  CANCELLED = "Cancelled",
}

export enum LocationType {
  STORE = "Store",
  WORKSHOP = "Workshop",
  FIELD = "Field",
}

export interface JobCardData {
  id: string;
  title: string;
  description: string;
  projectCode?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedDuration: string; // e.g., "2 hours", "1 day", "3 days"
  location: string;
  assignedTo: string;
  status: 'planned' | 'in_progress' | 'completed' | 'on_hold';
  toolsRequired: string[];
  safetyRequirements?: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryStats {
  totalTools: number;
  availableTools: number;
  toolsInUse: number;
  overdueLoans: number;
  activeStaff: number;
}

export enum UserRole {
  ADMIN = "admin",
  STOREKEEPER = "storekeeper",
  DEPARTMENT_HEAD = "department_head",
}