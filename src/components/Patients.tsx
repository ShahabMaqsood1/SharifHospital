import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import type { Doctor, OPDRecord, Patient } from "../types";

interface PatientsProps {
  patients: Patient[];
  opds: OPDRecord[];
  doctors: Doctor[];
}

export default function Patients({ patients, opds, doctors }: PatientsProps) {
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [...patients].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.phone.includes(term) ||
        p.mrNumber.toLowerCase().includes(term) ||
        p.cnic.includes(term)
    );
  }, [search, patients]);

  const patientHistory = useMemo(() => {
    if (!selectedPatient) return [];
    return opds
      .filter((opd) => opd.patientId === selectedPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((opd) => ({
        ...opd,
        doctor: doctors.find((d) => d.id === opd.doctorId),
      }));
  }, [selectedPatient, opds, doctors]);

  const patientsByPhone = useMemo(() => {
    if (!selectedPatient) return [];
    return patients.filter((p) => p.phone === selectedPatient.phone && p.id !== selectedPatient.id);
  }, [selectedPatient, patients]);

  const formatAge = (p: Patient) => `${p.ageValue} ${p.ageUnit.toLowerCase()}`;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Patient Records</h2>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, MR number, or CNIC..."
            className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 text-base focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
          />
          <Search className="absolute left-3.5 top-3.5 text-slate-400" size={20} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">MR #</th>
                  <th className="px-4 py-3 text-left font-medium">Name</th>
                  <th className="px-4 py-3 text-left font-medium">Phone</th>
                  <th className="px-4 py-3 text-left font-medium">Age</th>
                  <th className="px-4 py-3 text-left font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No patients found.
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{patient.mrNumber}</td>
                      <td className="px-4 py-3 text-slate-700">{patient.name}</td>
                      <td className="px-4 py-3 text-slate-700">{patient.phone}</td>
                      <td className="px-4 py-3 text-slate-700">{formatAge(patient)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelectedPatient(patient)}
                          className="flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          {selectedPatient ? (
            <div className="rounded-xl border border-teal-100 bg-teal-50 p-5">
              <h3 className="text-lg font-bold text-slate-900">{selectedPatient.name}</h3>
              <div className="mt-3 space-y-2 text-sm">
                <p className="text-slate-600">
                  MR #: <span className="font-semibold text-slate-900">{selectedPatient.mrNumber}</span>
                </p>
                <p className="text-slate-600">
                  Phone: <span className="font-semibold text-slate-900">{selectedPatient.phone}</span>
                </p>
                <p className="text-slate-600">
                  Age: <span className="font-semibold text-slate-900">{formatAge(selectedPatient)}</span>
                </p>
                <p className="text-slate-600">
                  Gender: <span className="font-semibold text-slate-900">{selectedPatient.gender}</span>
                </p>
                {selectedPatient.weight > 0 && (
                  <p className="text-slate-600">
                    Weight: <span className="font-semibold text-slate-900">{selectedPatient.weight} {selectedPatient.weightUnit}</span>
                  </p>
                )}
                <p className="text-slate-600">
                  CNIC: <span className="font-semibold text-slate-900">{selectedPatient.cnic || "-"}</span>
                </p>
                <p className="text-slate-600">
                  S/O W/O: <span className="font-semibold text-slate-900">{selectedPatient.fatherHusbandName || "-"}</span>
                </p>
                <p className="text-slate-600">
                  Address: <span className="font-semibold text-slate-900">{selectedPatient.address || "-"}</span>
                </p>
              </div>

              {patientsByPhone.length > 0 && (
                <div className="mt-4 rounded-lg border border-teal-200 bg-white p-3">
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Other patients on this phone</p>
                  <ul className="space-y-1">
                    {patientsByPhone.map((p) => (
                      <li key={p.id} className="text-sm text-slate-700">
                        {p.name} ({p.mrNumber})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold text-slate-700">OPD History</p>
                {patientHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">No OPD history.</p>
                ) : (
                  <ul className="space-y-2">
                    {patientHistory.map((opd) => (
                      <li key={opd.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
                        <p className="font-medium text-slate-900">{opd.doctor?.name || "Unknown Doctor"}</p>
                        <p className="text-slate-500">
                          {opd.opdDate} • Slip: {opd.slipNumber} • App#: {opd.appointmentNumber} • Total: Rs. {opd.totalAmount.toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              Select a patient to view details and history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
