export type UserRole =
  | "Admin"
  | "Receptionist"
  | "Doctor"
  | "Pharmacist"
  | "Lab Technician"
  | "Inventory Manager"
  | "Records Staff";

export type AgeUnit = "Days" | "Months" | "Years";
export type WeightUnit = "kg" | "lbs";
export type OPDStatus = "Waiting" | "In-Progress" | "Completed" | "Cancelled";
export type View =
  | "dashboard"
  | "opd"
  | "opd-list"
  | "patients"
  | "doctors"
  | "reports"
  | "users"
  | "backup"
  | "pharmacy"
  | "laboratory"
  | "doctor-panel"
  | "inventory"
  | "records";

export interface Permission {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface User {
  id: string;
  username: string;
  name: string;
  password: string;
  role: UserRole;
  active: boolean;
  permissions: Permission[];
}

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  type: "Medical Officer" | "Consultant" | "Specialist";
  fee: number;
  allowsFreeOPD: boolean;
  active: boolean;
}

export interface Patient {
  id: string;
  mrNumber: string;
  name: string;
  fatherHusbandName: string;
  phone: string;
  cnic: string;
  ageValue: number;
  ageUnit: AgeUnit;
  weight: number;
  weightUnit: WeightUnit;
  gender: "Male" | "Female" | "Other";
  address: string;
  createdAt: string;
}

export interface OPDVitals {
  weight?: number;
  bloodPressure?: string;
  temperature?: number;
  pulse?: number;
}

export interface SpecialProcedure {
  name: string;
  amount: number;
}

export interface ProcedureCatalogItem {
  id: string;
  name: string;
  defaultAmount: number;
}

export interface OPDRecord {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentNumber: number;
  originalFee: number;
  fee: number;
  isProcedureOnly: boolean;
  isEmergency: boolean;
  isFree: boolean;
  discount: number;
  discountReason: string;
  procedures: SpecialProcedure[];
  totalAmount: number;
  paymentMethod: "Cash" | "Online";
  opdDate: string;
  slipNumber: string;
  status: OPDStatus;
  vitals?: OPDVitals;
  notes?: string;
  createdAt: string;
  createdBy: string;
  modifiedBy?: string;
  modifiedAt?: string;
}

export interface BackupData {
  version: string;
  createdAt: string;
  doctors: Doctor[];
  patients: Patient[];
  opds: OPDRecord[];
  users: User[];
  procedures: ProcedureCatalogItem[];
}
