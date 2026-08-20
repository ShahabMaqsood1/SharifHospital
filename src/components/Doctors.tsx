import { useState } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import type { Doctor } from "../types";

interface DoctorsProps {
  doctors: Doctor[];
  onSaveDoctors: (doctors: Doctor[]) => void;
}

const emptyDoctor: Omit<Doctor, "id"> = {
  name: "",
  qualification: "",
  type: "Medical Officer",
  fee: 500,
  allowsFreeOPD: false,
  active: true,
};

export default function Doctors({ doctors, onSaveDoctors }: DoctorsProps) {
  const [editingDoctors, setEditingDoctors] = useState<Doctor[]>(doctors);
  const [showAdd, setShowAdd] = useState(false);
  const [newDoctor, setNewDoctor] = useState(emptyDoctor);

  const updateDoctor = (id: string, field: keyof Doctor, value: string | number | boolean) => {
    setEditingDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const toggleActive = (id: string) => {
    setEditingDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d))
    );
  };

  const toggleFreeOPD = (id: string) => {
    setEditingDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, allowsFreeOPD: !d.allowsFreeOPD } : d))
    );
  };

  const handleAdd = () => {
    if (!newDoctor.name) {
      alert("Doctor name is required.");
      return;
    }
    const doctor: Doctor = { ...newDoctor, id: crypto.randomUUID() };
    const updated = [...editingDoctors, doctor];
    setEditingDoctors(updated);
    onSaveDoctors(updated);
    setNewDoctor(emptyDoctor);
    setShowAdd(false);
  };

  const handleRemove = (id: string) => {
    if (!confirm("Are you sure you want to remove this doctor?")) return;
    const updated = editingDoctors.filter((d) => d.id !== id);
    setEditingDoctors(updated);
    onSaveDoctors(updated);
  };

  const handleSave = () => {
    onSaveDoctors(editingDoctors);
    alert("Doctors updated successfully.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Doctor Management</h2>
          <p className="text-sm text-slate-500">Configure doctors, fees, and free OPD allowance.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700"
        >
          <Plus size={18} />
          Add Doctor
        </button>
      </div>

      {showAdd && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Add New Doctor</h3>
            <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={newDoctor.name}
              onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
              placeholder="Doctor name"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <input
              type="text"
              value={newDoctor.qualification}
              onChange={(e) => setNewDoctor({ ...newDoctor, qualification: e.target.value })}
              placeholder="Qualification"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <select
              value={newDoctor.type}
              onChange={(e) => setNewDoctor({ ...newDoctor, type: e.target.value as Doctor["type"] })}
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            >
              <option>Medical Officer</option>
              <option>Consultant</option>
              <option>Specialist</option>
            </select>
            <input
              type="number"
              value={newDoctor.fee}
              onChange={(e) => setNewDoctor({ ...newDoctor, fee: parseInt(e.target.value) || 0 })}
              placeholder="Fee"
              className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5">
              <input
                type="checkbox"
                checked={newDoctor.allowsFreeOPD}
                onChange={(e) => setNewDoctor({ ...newDoctor, allowsFreeOPD: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-600"
              />
              <span className="text-sm text-slate-700">Allow Free</span>
            </label>
          </div>
          <button onClick={handleAdd} className="mt-4 flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-800">
            <Save size={18} />
            Save Doctor
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Doctor Name</th>
                <th className="px-4 py-3 text-left font-medium">Qualification</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Fee (Rs.)</th>
                <th className="px-4 py-3 text-left font-medium">Free Allowed</th>
                <th className="px-4 py-3 text-left font-medium">Active</th>
                <th className="px-4 py-3 text-left font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {editingDoctors.map((doctor) => (
                <tr key={doctor.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={doctor.name}
                      onChange={(e) => updateDoctor(doctor.id, "name", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 hover:border-slate-300 focus:border-teal-500 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={doctor.qualification}
                      onChange={(e) => updateDoctor(doctor.id, "qualification", e.target.value)}
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 hover:border-slate-300 focus:border-teal-500 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={doctor.type}
                      onChange={(e) => updateDoctor(doctor.id, "type", e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 focus:border-teal-500 focus:outline-none"
                    >
                      <option>Medical Officer</option>
                      <option>Consultant</option>
                      <option>Specialist</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={doctor.fee}
                      onChange={(e) => updateDoctor(doctor.id, "fee", parseInt(e.target.value) || 0)}
                      className="w-28 rounded border border-slate-300 px-2 py-1 focus:border-teal-500 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <label className="inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={doctor.allowsFreeOPD}
                        onChange={() => toggleFreeOPD(doctor.id)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="ml-2 text-slate-700">{doctor.allowsFreeOPD ? "Yes" : "No"}</span>
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <label className="inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={doctor.active}
                        onChange={() => toggleActive(doctor.id)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="ml-2 text-slate-700">{doctor.active ? "Yes" : "No"}</span>
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleRemove(doctor.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Remove doctor"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
