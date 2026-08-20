import { useState } from "react";
import { Plus, Save, Trash2, X, Shield } from "lucide-react";
import type { User, UserRole, Permission } from "../../types";
import { adminPermissions, defaultPermissions } from "../../storage";

interface UsersProps {
  users: User[];
  onSaveUsers: (users: User[]) => void;
}

const roles: UserRole[] = ["Admin", "Receptionist", "Doctor", "Pharmacist", "Lab Technician", "Inventory Manager", "Records Staff"];

const modules = [
  "dashboard",
  "opd",
  "patients",
  "doctors",
  "reports",
  "users",
  "backup",
  "pharmacy",
  "laboratory",
  "doctor-panel",
  "inventory",
  "records",
];

const emptyUser: Omit<User, "id" | "permissions"> = {
  username: "",
  name: "",
  password: "",
  role: "Receptionist",
  active: true,
};

function getDefaultPermissions(role: UserRole): Permission[] {
  if (role === "Admin") return adminPermissions;
  return defaultPermissions.map((p) => ({ ...p }));
}

export default function Users({ users, onSaveUsers }: UsersProps) {
  const [editingUsers, setEditingUsers] = useState<User[]>(users);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState(emptyUser);
  const [changePasswordUserId, setChangePasswordUserId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const updateUser = (id: string, field: keyof User, value: string | boolean) => {
    setEditingUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const updated = { ...u, [field]: value };
        if (field === "role" && typeof value === "string") {
          updated.permissions = getDefaultPermissions(value as UserRole);
        }
        return updated;
      })
    );
  };

  const togglePermission = (userId: string, module: string, perm: keyof Permission) => {
    setEditingUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const perms = u.permissions.map((p) => (p.module === module ? { ...p, [perm]: !p[perm as keyof Permission] } : p));
        return { ...u, permissions: perms };
      })
    );
  };

  const handleAdd = () => {
    if (!newUser.username || !newUser.name || !newUser.password) {
      alert("Username, name, and password are required.");
      return;
    }
    if (editingUsers.some((u) => u.username === newUser.username)) {
      alert("Username already exists.");
      return;
    }
    const user: User = {
      ...newUser,
      id: crypto.randomUUID(),
      permissions: getDefaultPermissions(newUser.role),
    };
    const updated = [...editingUsers, user];
    setEditingUsers(updated);
    onSaveUsers(updated);
    setNewUser(emptyUser);
    setShowAdd(false);
  };

  const handleRemove = (id: string) => {
    if (!confirm("Are you sure you want to remove this user?")) return;
    const updated = editingUsers.filter((u) => u.id !== id);
    setEditingUsers(updated);
    onSaveUsers(updated);
  };

  const handleSave = () => {
    onSaveUsers(editingUsers);
    alert("Users updated successfully.");
  };

  const handleChangePassword = () => {
    setPasswordMessage("");
    if (!changePasswordUserId) {
      setPasswordMessage("Please select a user.");
      return;
    }
    if (!newPassword) {
      setPasswordMessage("Please enter a new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Passwords do not match.");
      return;
    }
    const updated = editingUsers.map((u) =>
      u.id === changePasswordUserId ? { ...u, password: newPassword } : u
    );
    setEditingUsers(updated);
    onSaveUsers(updated);
    setNewPassword("");
    setConfirmPassword("");
    setChangePasswordUserId("");
    setPasswordMessage("Password changed successfully.");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-semibold text-slate-900">Change Password</h3>
        <p className="mb-4 text-sm text-slate-500">Select a user and set a new password.</p>
        {passwordMessage && (
          <p className={`mb-3 text-sm ${passwordMessage.includes("successfully") ? "text-green-600" : "text-red-600"}`}>
            {passwordMessage}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={changePasswordUserId}
            onChange={(e) => setChangePasswordUserId(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">-- Select User --</option>
            {editingUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.username}) {user.role === "Admin" ? "- Admin" : ""}
              </option>
            ))}
          </select>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
          />
          <button
            onClick={handleChangePassword}
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-800"
          >
            Change Password
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <p className="text-sm text-slate-500">Create users, assign roles, and control permissions.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700"
        >
          <Plus size={18} />
          Add User
        </button>
      </div>

      {showAdd && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Add New User</h3>
            <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              placeholder="Username"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="Full name"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <input
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Password"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              onClick={handleAdd}
              className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-800"
            >
              <Save size={18} />
              Save User
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {editingUsers.map((user) => (
          <div key={user.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                  <Shield size={20} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{user.name}</p>
                  <p className="text-sm text-slate-500">
                    @{user.username} • {user.role} • {user.active ? "Active" : "Inactive"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleRemove(user.id)}
                className="text-red-500 hover:text-red-700"
                title="Remove user"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={user.name}
                onChange={(e) => updateUser(user.id, "name", e.target.value)}
                placeholder="Full name"
                className="rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none"
              />
              <select
                value={user.role}
                onChange={(e) => updateUser(user.id, "role", e.target.value)}
                className="rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <input
                type="password"
                value={user.password}
                onChange={(e) => updateUser(user.id, "password", e.target.value)}
                placeholder="Password"
                className="rounded-lg border border-slate-300 px-4 py-2 focus:border-teal-500 focus:outline-none"
              />
              <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2">
                <input
                  type="checkbox"
                  checked={user.active}
                  onChange={(e) => updateUser(user.id, "active", e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                <span className="text-sm text-slate-700">Active</span>
              </label>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Permissions</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Module</th>
                      <th className="px-3 py-2 text-center font-medium">View</th>
                      <th className="px-3 py-2 text-center font-medium">Create</th>
                      <th className="px-3 py-2 text-center font-medium">Edit</th>
                      <th className="px-3 py-2 text-center font-medium">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {modules.map((module) => {
                      const perm = user.permissions.find((p) => p.module === module) || {
                        module,
                        canView: false,
                        canCreate: false,
                        canEdit: false,
                        canDelete: false,
                      };
                      return (
                        <tr key={module} className="hover:bg-slate-50">
                          <td className="px-3 py-2 capitalize text-slate-700">{module.replace("-", " ")}</td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={perm.canView}
                              onChange={() => togglePermission(user.id, module, "canView")}
                              className="h-4 w-4 rounded border-slate-300 text-teal-600"
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={perm.canCreate}
                              onChange={() => togglePermission(user.id, module, "canCreate")}
                              className="h-4 w-4 rounded border-slate-300 text-teal-600"
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={perm.canEdit}
                              onChange={() => togglePermission(user.id, module, "canEdit")}
                              className="h-4 w-4 rounded border-slate-300 text-teal-600"
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={perm.canDelete}
                              onChange={() => togglePermission(user.id, module, "canDelete")}
                              className="h-4 w-4 rounded border-slate-300 text-teal-600"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        className="flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-bold text-white shadow hover:bg-teal-700"
      >
        <Save size={20} />
        Save All Changes
      </button>
    </div>
  );
}
