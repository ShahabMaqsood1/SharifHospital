import { useMemo, useState } from "react";
import { Calendar, Download, Search } from "lucide-react";
import type { Doctor, OPDRecord, Patient } from "../types";

interface ReportsProps {
  opds: OPDRecord[];
  patients: Patient[];
  doctors: Doctor[];
}

export default function Reports({ opds, patients, doctors }: ReportsProps) {
  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [doctorSearch, setDoctorSearch] = useState("");

  const filteredOPDs = useMemo(() => {
    return opds
      .filter((opd) => {
        const inDateRange = opd.opdDate >= fromDate && opd.opdDate <= toDate;
        if (!inDateRange) return false;
        if (!doctorSearch.trim()) return true;
        const doctor = doctors.find((d) => d.id === opd.doctorId);
        return doctor?.name.toLowerCase().includes(doctorSearch.toLowerCase());
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((opd) => ({
        ...opd,
        patient: patients.find((p) => p.id === opd.patientId),
        doctor: doctors.find((d) => d.id === opd.doctorId),
      }));
  }, [opds, patients, doctors, fromDate, toDate, doctorSearch]);

  const doctorSummary = useMemo(() => {
    const summary = new Map<string, { doctor: Doctor; count: number; revenue: number; freeCount: number }>();
    filteredOPDs.forEach((opd) => {
      if (!opd.doctor) return;
      const existing = summary.get(opd.doctor.id);
      if (existing) {
        existing.count += 1;
        existing.revenue += opd.totalAmount;
        if (opd.isFree) existing.freeCount += 1;
      } else {
        summary.set(opd.doctor.id, {
          doctor: opd.doctor,
          count: 1,
          revenue: opd.totalAmount,
          freeCount: opd.isFree ? 1 : 0,
        });
      }
    });
    return Array.from(summary.values()).sort((a, b) => b.count - a.count);
  }, [filteredOPDs]);

  const totalOPDs = filteredOPDs.length;
  const totalRevenue = filteredOPDs.reduce((sum, opd) => sum + opd.totalAmount, 0);
  const totalFree = filteredOPDs.filter((opd) => opd.isFree).length;

  const handleExport = () => {
    const rows = [
      ["Slip #", "Date", "Patient Name", "MR #", "Doctor", "Type", "App#", "OPD Fee", "Procedures", "Total", "Payment", "Free"],
      ...filteredOPDs.map((opd) => [
        opd.slipNumber,
        opd.opdDate,
        opd.patient?.name || "",
        opd.patient?.mrNumber || "",
        opd.doctor?.name || "",
        opd.doctor?.type || "",
        opd.appointmentNumber.toString(),
        opd.fee.toString(),
        opd.procedures.map((p) => `${p.name}(${p.amount})`).join("; "),
        opd.totalAmount.toString(),
        opd.paymentMethod || "Cash",
        opd.isFree ? "Yes" : "No",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sharif-hospital-report-${fromDate}-to-${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Daily Progress Reports</h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">From Date</label>
            <div className="relative">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">To Date</label>
            <div className="relative">
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-sm font-medium text-slate-700">Search Doctor</label>
            <div className="relative">
              <input
                type="text"
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                placeholder="Type doctor name..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-slate-500">Total OPDs</p>
            <p className="text-2xl font-bold text-slate-900">{totalOPDs}</p>
          </div>
          <div className="rounded-lg bg-green-50 p-4">
            <p className="text-sm text-slate-500">Total Revenue</p>
            <p className="text-2xl font-bold text-teal-700">Rs. {totalRevenue.toLocaleString()}</p>
          </div>
          <div className="rounded-lg bg-purple-50 p-4">
            <p className="text-sm text-slate-500">Free OPDs</p>
            <p className="text-2xl font-bold text-slate-900">{totalFree}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Doctor Summary</h3>
          </div>
          <div className="p-2">
            {doctorSummary.length === 0 ? (
              <p className="p-4 text-center text-sm text-slate-500">No data for selected dates.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {doctorSummary.map(({ doctor, count, revenue, freeCount }) => (
                  <li key={doctor.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-900">{doctor.name}</p>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                        {count} OPDs
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{doctor.type}</p>
                    <div className="mt-1 flex justify-between text-sm">
                      <span className="font-semibold text-slate-700">Revenue: Rs. {revenue.toLocaleString()}</span>
                      {freeCount > 0 && <span className="text-green-600">{freeCount} Free</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-slate-900">OPD Details</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Slip #</th>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                  <th className="px-4 py-3 text-left font-medium">Patient</th>
                  <th className="px-4 py-3 text-left font-medium">Doctor</th>
                  <th className="px-4 py-3 text-left font-medium">App#</th>
                  <th className="px-4 py-3 text-left font-medium">OPD Fee</th>
                  <th className="px-4 py-3 text-left font-medium">Procedures</th>
                  <th className="px-4 py-3 text-left font-medium">Total</th>
                  <th className="px-4 py-3 text-left font-medium">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOPDs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      No OPD records found for selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredOPDs.map((opd) => (
                    <tr key={opd.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{opd.slipNumber}</td>
                      <td className="px-4 py-3 text-slate-700">{opd.opdDate}</td>
                      <td className="px-4 py-3 text-slate-700">
                        {opd.patient?.name}
                        <br />
                        <span className="text-xs text-slate-500">{opd.patient?.mrNumber}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{opd.doctor?.name}</td>
                      <td className="px-4 py-3 text-slate-700">{opd.appointmentNumber}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {opd.isFree ? <span className="text-green-600">Free</span> : `Rs. ${opd.fee.toLocaleString()}`}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {opd.procedures.length > 0
                          ? opd.procedures.map((p) => `${p.name} (${p.amount})`).join(", ")
                          : "-"}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">Rs. {opd.totalAmount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-700">{opd.paymentMethod || "Cash"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
