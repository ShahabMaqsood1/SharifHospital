import { useMemo } from "react";
import {
  Users,
  Stethoscope,
  Banknote,
  TrendingUp,
  Pill,
  FlaskConical,
  Package,
  FolderOpen,
  Shield,
  Database,
  FileText,
} from "lucide-react";
import type { Doctor, OPDRecord, Patient, User, View } from "../types";
import BackupReminder from "./BackupReminder";

interface DashboardProps {
  user: User;
  patients: Patient[];
  opds: OPDRecord[];
  doctors: Doctor[];
  onNavigate: (view: View) => void;
}

export default function Dashboard({ user, patients, opds, doctors, onNavigate }: DashboardProps) {
  const today = new Date().toISOString().split("T")[0];

  const hasPermission = (module: string) => {
    if (user.role === "Admin") return true;
    const perm = user.permissions.find((p) => p.module === module);
    return perm?.canView || false;
  };

  const stats = useMemo(() => {
    const todayOPDs = opds.filter((opd) => opd.opdDate === today);
    const todayRevenue = todayOPDs.reduce((sum, opd) => sum + opd.totalAmount, 0);
    return {
      totalPatients: patients.length,
      todayOPDs: todayOPDs.length,
      todayRevenue,
      totalOPDs: opds.length,
    };
  }, [patients, opds, today]);

  const recentOPDs = useMemo(() => {
    return [...opds]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
      .map((opd) => {
        const patient = patients.find((p) => p.id === opd.patientId);
        const doctor = doctors.find((d) => d.id === opd.doctorId);
        return { ...opd, patient, doctor };
      });
  }, [opds, patients, doctors]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-teal-700 p-6 text-white shadow-lg sm:p-8">
        <h2 className="text-2xl font-bold sm:text-3xl">Welcome to Sharif Hospital</h2>
        <p className="mt-2 text-teal-100">Hospital Management System — Module 1: OPD</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {hasPermission("opd") && (
            <button
              onClick={() => onNavigate("opd")}
              className="rounded-xl bg-white px-6 py-3 font-semibold text-teal-700 shadow transition-transform hover:scale-105"
            >
              + Create New OPD Slip
            </button>
          )}
          {hasPermission("patients") && (
            <button
              onClick={() => onNavigate("patients")}
              className="rounded-xl border border-teal-400 bg-transparent px-6 py-3 font-semibold text-white transition-colors hover:bg-teal-600"
            >
              Search Patients
            </button>
          )}
        </div>
      </div>

      <BackupReminder />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Users size={24} />} label="Total Patients" value={stats.totalPatients} color="bg-blue-50 text-blue-600" />
        <StatCard icon={<Stethoscope size={24} />} label="Today's OPDs" value={stats.todayOPDs} color="bg-teal-50 text-teal-600" />
        <StatCard icon={<Banknote size={24} />} label="Today's Revenue" value={`Rs. ${stats.todayRevenue.toLocaleString()}`} color="bg-green-50 text-green-600" />
        <StatCard icon={<TrendingUp size={24} />} label="Total OPDs" value={stats.totalOPDs} color="bg-purple-50 text-purple-600" />
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-slate-900">Modules</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hasPermission("opd") && (
            <ModuleCard icon={<Stethoscope size={24} />} title="OPD" desc="Create OPD slips" onClick={() => onNavigate("opd")} />
          )}
          {hasPermission("opd") && (
            <ModuleCard icon={<FileText size={24} />} title="OPD List" desc="View & print slips" onClick={() => onNavigate("opd-list")} />
          )}
          {hasPermission("patients") && (
            <ModuleCard icon={<Users size={24} />} title="Patients" desc="Patient records" onClick={() => onNavigate("patients")} />
          )}
          {hasPermission("doctor-panel") && (
            <ModuleCard icon={<Stethoscope size={24} />} title="Doctor Panel" desc="Check patients" onClick={() => onNavigate("doctor-panel")} />
          )}
          {hasPermission("pharmacy") && (
            <ModuleCard icon={<Pill size={24} />} title="Pharmacy" desc="Medicine sales" onClick={() => onNavigate("pharmacy")} />
          )}
          {hasPermission("laboratory") && (
            <ModuleCard icon={<FlaskConical size={24} />} title="Laboratory" desc="Lab tests" onClick={() => onNavigate("laboratory")} />
          )}
          {hasPermission("inventory") && (
            <ModuleCard icon={<Package size={24} />} title="Inventory" desc="Stock management" onClick={() => onNavigate("inventory")} />
          )}
          {hasPermission("records") && (
            <ModuleCard icon={<FolderOpen size={24} />} title="Records" desc="Medical records" onClick={() => onNavigate("records")} />
          )}
          {hasPermission("reports") && (
            <ModuleCard icon={<TrendingUp size={24} />} title="Reports" desc="Daily progress" onClick={() => onNavigate("reports")} />
          )}
          {hasPermission("users") && (
            <ModuleCard icon={<Shield size={24} />} title="Users" desc="Manage users & roles" onClick={() => onNavigate("users")} />
          )}
          {hasPermission("backup") && (
            <ModuleCard icon={<Database size={24} />} title="Backup" desc="Backup & restore" onClick={() => onNavigate("backup")} />
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Recent OPD Slips</h3>
          {hasPermission("reports") && (
            <button onClick={() => onNavigate("reports")} className="text-sm font-medium text-teal-600 hover:underline">
              View Reports
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Slip #</th>
                <th className="px-5 py-3 text-left font-medium">Patient</th>
                <th className="px-5 py-3 text-left font-medium">Doctor</th>
                <th className="px-5 py-3 text-left font-medium">Fee</th>
                <th className="px-5 py-3 text-left font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOPDs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    No OPD records found. Create your first OPD slip.
                  </td>
                </tr>
              ) : (
                recentOPDs.map((opd) => (
                  <tr key={opd.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">{opd.slipNumber}</td>
                    <td className="px-5 py-3 text-slate-700">{opd.patient?.name || "-"}</td>
                    <td className="px-5 py-3 text-slate-700">{opd.doctor?.name || "-"}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">Rs. {opd.totalAmount.toLocaleString()}</td>
                    <td className="px-5 py-3 text-slate-500">{opd.opdDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`inline-flex rounded-lg p-3 ${color}`}>{icon}</div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

function ModuleCard({ icon, title, desc, onClick }: { icon: React.ReactNode; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-transform hover:scale-[1.02] hover:border-teal-300"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">{icon}</div>
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </button>
  );
}
