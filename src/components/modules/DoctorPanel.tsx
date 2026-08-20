import { Users } from "lucide-react";
import type { Doctor, OPDRecord, OPDStatus, Patient } from "../../types";

interface DoctorPanelProps {
  currentUser: { name: string; role: string };
  opds: OPDRecord[];
  patients: Patient[];
  doctors: Doctor[];
  onUpdateOPD: (opd: OPDRecord) => void;
}

export default function DoctorPanel({ currentUser, opds, patients, doctors, onUpdateOPD }: DoctorPanelProps) {
  const today = new Date().toISOString().split("T")[0];
  const todaysOPDs = opds
    .filter((opd) => opd.opdDate === today)
    .map((opd) => ({
      ...opd,
      patient: patients.find((p) => p.id === opd.patientId),
      doctor: doctors.find((d) => d.id === opd.doctorId),
    }))
    .sort((a, b) => a.appointmentNumber - b.appointmentNumber);

  const updateStatus = (opd: OPDRecord, status: OPDStatus) => {
    onUpdateOPD({
      ...opd,
      status,
      modifiedBy: currentUser.name,
      modifiedAt: new Date().toISOString(),
    });
  };

  const statusColors: Record<OPDStatus, string> = {
    Waiting: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "In-Progress": "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Doctor Panel</h2>
        <div className="rounded-lg bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700">
          {currentUser.name} ({currentUser.role})
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-2xl font-bold text-slate-900">{todaysOPDs.length}</p>
          <p className="text-sm text-slate-500">Today's Patients</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-2xl font-bold text-yellow-600">{todaysOPDs.filter((o) => o.status === "Waiting").length}</p>
          <p className="text-sm text-slate-500">Waiting</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{todaysOPDs.filter((o) => o.status === "In-Progress").length}</p>
          <p className="text-sm text-slate-500">In Progress</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-2xl font-bold text-green-600">{todaysOPDs.filter((o) => o.status === "Completed").length}</p>
          <p className="text-sm text-slate-500">Completed</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <Users size={18} />
            Today's OPD Queue
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">App#</th>
                <th className="px-4 py-3 text-left font-medium">Patient</th>
                <th className="px-4 py-3 text-left font-medium">Doctor</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todaysOPDs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No OPDs for today.
                  </td>
                </tr>
              ) : (
                todaysOPDs.map((opd) => (
                  <tr key={opd.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-teal-700">{opd.appointmentNumber}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {opd.patient?.name}
                      <br />
                      <span className="text-xs text-slate-500">{opd.patient?.mrNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{opd.doctor?.name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColors[opd.status]}`}>
                        {opd.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={opd.status}
                        onChange={(e) => updateStatus(opd, e.target.value as OPDStatus)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
                      >
                        <option>Waiting</option>
                        <option>In-Progress</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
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
