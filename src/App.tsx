import { useEffect, useState } from "react";
import type { Doctor, OPDRecord, Patient, User, View } from "./types";
import {
  getCurrentUser,
  getDoctors,
  getOPDs,
  getPatients,
  getUsers,
  initializeData,
  saveDoctors,
  saveOPDs,
  savePatients,
  saveUsers,
  setCurrentUser,
} from "./storage";
import Header from "./components/Header";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import OPDForm from "./components/OPDForm";
import Doctors from "./components/Doctors";
import Patients from "./components/Patients";
import Reports from "./components/Reports";
import OPDList from "./components/OPDList";
import Users from "./components/admin/Users";
import BackupRestore from "./components/admin/BackupRestore";
import Pharmacy from "./components/modules/Pharmacy";
import Laboratory from "./components/modules/Laboratory";
import DoctorPanel from "./components/modules/DoctorPanel";
import Inventory from "./components/modules/Inventory";
import Records from "./components/modules/Records";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>("dashboard");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [opds, setOPDs] = useState<OPDRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    initializeData();
    const savedUser = getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
    refreshData();
  }, []);

  const refreshData = () => {
    setPatients(getPatients());
    setDoctors(getDoctors());
    setOPDs(getOPDs());
    setUsers(getUsers());
  };

  const handleLogin = (username: string, password: string): boolean => {
    const foundUser = getUsers().find(
      (u) => u.username === username && u.password === password && u.active
    );
    if (foundUser) {
      setUser(foundUser);
      setCurrentUser(foundUser);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentUser(null);
    setView("dashboard");
  };

  const handleSavePatient = (patient: Patient) => {
    const updated = [...patients, patient];
    setPatients(updated);
    savePatients(updated);
  };

  const handleSaveOPD = (opd: OPDRecord) => {
    const updated = [...opds, opd];
    setOPDs(updated);
    saveOPDs(updated);
  };

  const handleUpdateOPD = (opd: OPDRecord) => {
    const updated = opds.map((o) => (o.id === opd.id ? opd : o));
    setOPDs(updated);
    saveOPDs(updated);
  };

  const handleSaveDoctors = (updatedDoctors: Doctor[]) => {
    setDoctors(updatedDoctors);
    saveDoctors(updatedDoctors);
  };

  const handleSaveUsers = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
  };

  const hasPermission = (module: string) => {
    if (!user) return false;
    if (user.role === "Admin") return true;
    const perm = user.permissions.find((p) => p.module === module);
    return perm?.canView || false;
  };

  const canAccess = (targetView: View) => {
    const map: Record<View, string> = {
      dashboard: "dashboard",
      opd: "opd",
      "opd-list": "opd-list",
      patients: "patients",
      doctors: "doctors",
      reports: "reports",
      users: "users",
      backup: "backup",
      pharmacy: "pharmacy",
      laboratory: "laboratory",
      "doctor-panel": "doctor-panel",
      inventory: "inventory",
      records: "records",
    };
    return hasPermission(map[targetView]);
  };

  const safeNavigate = (targetView: View) => {
    if (canAccess(targetView)) {
      setView(targetView);
    } else {
      alert("You don't have permission to access this module.");
    }
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header user={user} activeView={view} onNavigate={safeNavigate} onLogout={handleLogout} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {view === "dashboard" && (
          <Dashboard user={user} patients={patients} opds={opds} doctors={doctors} onNavigate={safeNavigate} />
        )}
        {view === "opd" && (
          <OPDForm
            patients={patients}
            doctors={doctors}
            currentUserName={user.name}
            isAdmin={user.role === "Admin"}
            onSavePatient={handleSavePatient}
            onSaveOPD={handleSaveOPD}
            onUpdateOPD={handleUpdateOPD}
          />
        )}
        {view === "opd-list" && (
          <OPDList
            opds={opds}
            patients={patients}
            doctors={doctors}
            currentUserName={user.name}
            isAdmin={user.role === "Admin"}
            onUpdateOPD={handleUpdateOPD}
          />
        )}
        {view === "doctors" && <Doctors doctors={doctors} onSaveDoctors={handleSaveDoctors} />}
        {view === "patients" && <Patients patients={patients} opds={opds} doctors={doctors} />}
        {view === "reports" && <Reports opds={opds} patients={patients} doctors={doctors} />}
        {view === "users" && <Users users={users} onSaveUsers={handleSaveUsers} />}
        {view === "backup" && <BackupRestore onRestore={refreshData} />}
        {view === "pharmacy" && <Pharmacy />}
        {view === "laboratory" && <Laboratory />}
        {view === "doctor-panel" && (
          <DoctorPanel currentUser={user} opds={opds} patients={patients} doctors={doctors} onUpdateOPD={handleUpdateOPD} />
        )}
        {view === "inventory" && <Inventory />}
        {view === "records" && <Records />}
      </main>
    </div>
  );
}
