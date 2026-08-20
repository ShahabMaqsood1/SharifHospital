import type { BackupData, Doctor, OPDRecord, Patient, ProcedureCatalogItem, User } from "./types";

const KEYS = {
  doctors: "sharif_hospital_doctors",
  patients: "sharif_hospital_patients",
  opds: "sharif_hospital_opds",
  users: "sharif_hospital_users",
  procedures: "sharif_hospital_procedures",
  currentUser: "sharif_hospital_current_user",
  backups: "sharif_hospital_backups",
  lastBackup: "sharif_hospital_last_backup",
};

export const defaultPermissions = [
  { module: "dashboard", canView: true, canCreate: false, canEdit: false, canDelete: false },
  { module: "opd", canView: true, canCreate: true, canEdit: false, canDelete: false },
  { module: "patients", canView: true, canCreate: true, canEdit: false, canDelete: false },
  { module: "doctors", canView: true, canCreate: false, canEdit: false, canDelete: false },
  { module: "reports", canView: true, canCreate: false, canEdit: false, canDelete: false },
  { module: "users", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "backup", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "pharmacy", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "laboratory", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "doctor-panel", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "inventory", canView: false, canCreate: false, canEdit: false, canDelete: false },
  { module: "records", canView: true, canCreate: false, canEdit: false, canDelete: false },
];

export const adminPermissions = defaultPermissions.map((p) => ({
  ...p,
  canView: true,
  canCreate: true,
  canEdit: true,
  canDelete: true,
}));

const defaultDoctors: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Ahmed Khan",
    qualification: "MBBS, FCPS (Medicine)",
    type: "Consultant",
    fee: 1000,
    allowsFreeOPD: false,
    active: true,
  },
  {
    id: "doc-2",
    name: "Dr. Fatima Ali",
    qualification: "MBBS",
    type: "Medical Officer",
    fee: 500,
    allowsFreeOPD: true,
    active: true,
  },
  {
    id: "doc-3",
    name: "Dr. Usman Tariq",
    qualification: "MBBS, FCPS (Surgery)",
    type: "Consultant",
    fee: 1000,
    allowsFreeOPD: false,
    active: true,
  },
  {
    id: "doc-4",
    name: "Dr. Sana Malik",
    qualification: "MBBS, MRCP",
    type: "Specialist",
    fee: 1500,
    allowsFreeOPD: false,
    active: true,
  },
];

const defaultProcedures: ProcedureCatalogItem[] = [
  { id: "proc-1", name: "Stitches", defaultAmount: 1000 },
  { id: "proc-2", name: "Dressing", defaultAmount: 500 },
  { id: "proc-3", name: "I&D", defaultAmount: 1500 },
  { id: "proc-4", name: "Nebulization", defaultAmount: 300 },
  { id: "proc-5", name: "Injection", defaultAmount: 200 },
  { id: "proc-6", name: "IV Drip", defaultAmount: 800 },
];

const defaultUsers: User[] = [
  {
    id: "user-1",
    username: "reception",
    name: "Reception Desk",
    password: "reception123",
    role: "Receptionist",
    active: true,
    permissions: defaultPermissions,
  },
  {
    id: "user-2",
    username: "admin",
    name: "Administrator",
    password: "admin123",
    role: "Admin",
    active: true,
    permissions: adminPermissions,
  },
];

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initializeData(): void {
  if (!localStorage.getItem(KEYS.doctors)) {
    setItem(KEYS.doctors, defaultDoctors);
  }
  if (!localStorage.getItem(KEYS.users)) {
    setItem(KEYS.users, defaultUsers);
  }
  if (!localStorage.getItem(KEYS.procedures)) {
    setItem(KEYS.procedures, defaultProcedures);
  }
}

export function getDoctors(): Doctor[] {
  return getItem<Doctor[]>(KEYS.doctors, defaultDoctors);
}

export function saveDoctors(doctors: Doctor[]): void {
  setItem(KEYS.doctors, doctors);
}

export function getPatients(): Patient[] {
  return getItem<Patient[]>(KEYS.patients, []);
}

export function savePatients(patients: Patient[]): void {
  setItem(KEYS.patients, patients);
}

export function getOPDs(): OPDRecord[] {
  return getItem<OPDRecord[]>(KEYS.opds, []);
}

export function saveOPDs(opds: OPDRecord[]): void {
  setItem(KEYS.opds, opds);
}

export function getProcedures(): ProcedureCatalogItem[] {
  return getItem<ProcedureCatalogItem[]>(KEYS.procedures, defaultProcedures);
}

export function saveProcedures(procedures: ProcedureCatalogItem[]): void {
  setItem(KEYS.procedures, procedures);
}

export function getUsers(): User[] {
  return getItem<User[]>(KEYS.users, defaultUsers);
}

export function saveUsers(users: User[]): void {
  setItem(KEYS.users, users);
}

export function getCurrentUser(): User | null {
  return getItem<User | null>(KEYS.currentUser, null);
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    setItem(KEYS.currentUser, user);
  } else {
    localStorage.removeItem(KEYS.currentUser);
  }
}

export function generateMRNumber(): string {
  const patients = getPatients();
  const year = new Date().getFullYear();
  const count = patients.length + 1;
  return `MR-${year}-${String(count).padStart(4, "0")}`;
}

export function generateSlipNumber(): string {
  const opds = getOPDs();
  const today = new Date();
  const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
  const todayCount = opds.filter((opd) => opd.slipNumber.startsWith(`OPD-${dateStr}`)).length + 1;
  return `OPD-${dateStr}-${String(todayCount).padStart(3, "0")}`;
}

export function generateAppointmentNumber(doctorId: string, opdDate: string): number {
  const opds = getOPDs();
  return opds.filter((opd) => opd.doctorId === doctorId && opd.opdDate === opdDate).length + 1;
}

export function createBackup(): BackupData {
  const backup: BackupData = {
    version: "1.0",
    createdAt: new Date().toISOString(),
    doctors: getDoctors(),
    patients: getPatients(),
    opds: getOPDs(),
    users: getUsers(),
    procedures: getProcedures(),
  };
  const backups = getBackups();
  backups.unshift({ timestamp: backup.createdAt, size: JSON.stringify(backup).length });
  setItem(KEYS.backups, backups.slice(0, 30));
  return backup;
}

export function getBackups(): { timestamp: string; size: number }[] {
  return getItem<{ timestamp: string; size: number }[]>(KEYS.backups, []);
}

export function restoreBackup(backup: BackupData): void {
  saveDoctors(backup.doctors || []);
  savePatients(backup.patients || []);
  saveOPDs(backup.opds || []);
  saveUsers(backup.users || []);
  saveProcedures(backup.procedures || []);
}

export function getLastBackupTime(): string | null {
  return localStorage.getItem(KEYS.lastBackup);
}

export function setLastBackupTime(time: string): void {
  localStorage.setItem(KEYS.lastBackup, time);
}

export function isBackupDue(hours: number = 24): boolean {
  const last = getLastBackupTime();
  if (!last) return true;
  const diff = new Date().getTime() - new Date(last).getTime();
  return diff > hours * 60 * 60 * 1000;
}

export function exportAllData(): BackupData {
  return createBackup();
}
