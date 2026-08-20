import {
  LayoutDashboard,
  Stethoscope,
  Users,
  FileText,
  LogOut,
  UserCog,
  Database,
  Pill,
  FlaskConical,
  Package,
  FolderOpen,
  Shield,
} from "lucide-react";
import type { User, View } from "../types";

interface HeaderProps {
  user: User;
  activeView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
}

export default function Header({ user, activeView, onNavigate, onLogout }: HeaderProps) {
  const hasPermission = (module: string) => {
    if (user.role === "Admin") return true;
    const perm = user.permissions.find((p) => p.module === module);
    return perm?.canView || false;
  };

  const navItems: { view: View; label: string; icon: React.ReactNode; module: string }[] = [
    { view: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} />, module: "dashboard" },
    { view: "opd", label: "New OPD", icon: <Stethoscope size={20} />, module: "opd" },
    { view: "opd-list", label: "OPD List", icon: <FileText size={20} />, module: "opd" },
    { view: "patients", label: "Patients", icon: <Users size={20} />, module: "patients" },
    { view: "doctor-panel", label: "Doctor Panel", icon: <Stethoscope size={20} />, module: "doctor-panel" },
    { view: "doctors", label: "Doctors", icon: <UserCog size={20} />, module: "doctors" },
    { view: "reports", label: "Reports", icon: <FileText size={20} />, module: "reports" },
    { view: "pharmacy", label: "Pharmacy", icon: <Pill size={20} />, module: "pharmacy" },
    { view: "laboratory", label: "Laboratory", icon: <FlaskConical size={20} />, module: "laboratory" },
    { view: "inventory", label: "Inventory", icon: <Package size={20} />, module: "inventory" },
    { view: "records", label: "Records", icon: <FolderOpen size={20} />, module: "records" },
    { view: "users", label: "Users", icon: <Shield size={20} />, module: "users" },
    { view: "backup", label: "Backup", icon: <Database size={20} />, module: "backup" },
  ];

  const visibleNavItems = navItems.filter((item) => hasPermission(item.module));

  return (
    <header className="sticky top-0 z-40 border-b border-teal-100 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Sharif Hospital" className="h-10 w-10 rounded-lg object-contain" />
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">Sharif Hospital</h1>
              <p className="text-xs text-slate-500">Shalimar Town, Gujranwala | 055 3859500</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
            <button
              onClick={onLogout}
              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 py-2">
          {visibleNavItems.map((item) => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                activeView === item.view
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
