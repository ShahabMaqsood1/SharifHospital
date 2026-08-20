import { useMemo, useRef, useState } from "react";
import { Search, Printer, Eye, Lock, RotateCcw, Calendar, X, Plus, Trash2, ChevronDown } from "lucide-react";
import type { Doctor, OPDRecord, Patient, ProcedureCatalogItem, SpecialProcedure } from "../types";
import { getProcedures, saveProcedures } from "../storage";

interface OPDListProps {
  opds: OPDRecord[];
  patients: Patient[];
  doctors: Doctor[];
  currentUserName: string;
  isAdmin: boolean;
  onUpdateOPD: (opd: OPDRecord) => void;
}

export default function OPDList({ opds, patients, doctors, currentUserName, isAdmin, onUpdateOPD }: OPDListProps) {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedOPD, setSelectedOPD] = useState<OPDRecord | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [originalFee, setOriginalFee] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [isFree, setIsFree] = useState(false);
  const [procedures, setProcedures] = useState<SpecialProcedure[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Online">("Cash");
  const [procedureCatalog, setProcedureCatalog] = useState<ProcedureCatalogItem[]>(getProcedures());
  const [selectedCatalogId, setSelectedCatalogId] = useState("");
  const [newProcedureName, setNewProcedureName] = useState("");
  const [newProcedureAmount, setNewProcedureAmount] = useState(0);
  const [adminPassword, setAdminPassword] = useState("");
  const [editError, setEditError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const filteredOPDs = useMemo(() => {
    return [...opds]
      .filter((opd) => {
        const patient = patients.find((p) => p.id === opd.patientId);
        const doctor = doctors.find((d) => d.id === opd.doctorId);
        const term = search.trim().toLowerCase();
        const matchesSearch =
          !term ||
          opd.slipNumber.toLowerCase().includes(term) ||
          opd.appointmentNumber.toString().includes(term) ||
          patient?.name.toLowerCase().includes(term) ||
          patient?.mrNumber.toLowerCase().includes(term) ||
          doctor?.name.toLowerCase().includes(term);
        const matchesDate = !selectedDate || opd.opdDate === selectedDate;
        return matchesSearch && matchesDate;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((opd) => ({
        ...opd,
        patient: patients.find((p) => p.id === opd.patientId),
        doctor: doctors.find((d) => d.id === opd.doctorId),
      }));
  }, [opds, patients, doctors, search, selectedDate]);

  const openOPD = (opd: OPDRecord) => {
    setSelectedOPD(opd);
    setOriginalFee(opd.originalFee);
    setDiscount(opd.discount);
    setIsFree(opd.isFree);
    setProcedures(opd.procedures || []);
    setPaymentMethod(opd.paymentMethod || "Cash");
    setSelectedCatalogId("");
    setNewProcedureName("");
    setNewProcedureAmount(0);
    setShowEdit(false);
    setAdminPassword("");
    setEditError("");
  };

  const calculateTotal = (opdFee: number, procs: SpecialProcedure[]) => {
    return opdFee + procs.reduce((sum, p) => sum + p.amount, 0);
  };

  const handleAddProcedure = () => {
    let name = "";
    let amount = 0;

    if (selectedCatalogId) {
      const item = procedureCatalog.find((p) => p.id === selectedCatalogId);
      if (item) {
        name = item.name;
        amount = newProcedureAmount > 0 ? newProcedureAmount : item.defaultAmount;
      }
    }

    if (newProcedureName.trim()) {
      name = newProcedureName.trim();
      amount = newProcedureAmount;
      if (!procedureCatalog.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
        const updatedCatalog = [...procedureCatalog, { id: crypto.randomUUID(), name, defaultAmount: amount }];
        setProcedureCatalog(updatedCatalog);
        saveProcedures(updatedCatalog);
      }
    }

    if (!name || !amount) return;

    setProcedures([...procedures, { name, amount }]);
    setSelectedCatalogId("");
    setNewProcedureName("");
    setNewProcedureAmount(0);
  };

  const handleRemoveProcedure = (index: number) => {
    setProcedures(procedures.filter((_, i) => i !== index));
  };

  const handleAdminEdit = () => {
    setEditError("");
    if (adminPassword !== "admin123") {
      setEditError("Incorrect admin password.");
      return;
    }
    if (!selectedOPD) return;

    const fee = isFree ? 0 : originalFee - discount;
    const updated: OPDRecord = {
      ...selectedOPD,
      originalFee,
      fee,
      isFree,
      discount,
      procedures,
      totalAmount: calculateTotal(fee, procedures),
      paymentMethod,
      modifiedBy: currentUserName,
      modifiedAt: new Date().toISOString(),
    };
    onUpdateOPD(updated);
    setSelectedOPD(updated);
    setShowEdit(false);
    setAdminPassword("");
  };

  const handlePrint = () => {
    window.print();
  };

  const closeDetail = () => {
    setSelectedOPD(null);
    setShowEdit(false);
    setAdminPassword("");
    setEditError("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">OPD List</h2>
          <p className="text-sm text-slate-500">View all OPD slips, print again, or edit (admin only).</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by slip #, appointment #, patient, MR #, doctor..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
          </div>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
            <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
          </div>
          {(search || selectedDate) && (
            <button
              onClick={() => { setSearch(""); setSelectedDate(""); }}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">App#</th>
                <th className="px-4 py-3 text-left font-medium">Slip #</th>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Patient</th>
                <th className="px-4 py-3 text-left font-medium">Doctor</th>
                <th className="px-4 py-3 text-left font-medium">Payment</th>
                <th className="px-4 py-3 text-left font-medium">Total</th>
                <th className="px-4 py-3 text-left font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredOPDs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      No OPD records found.
                    </td>
                  </tr>
                ) : (
                filteredOPDs.map((opd) => (
                  <tr key={opd.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {opd.isProcedureOnly ? (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Procedure</span>
                      ) : opd.isEmergency ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Emergency</span>
                      ) : (
                        <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-medium text-teal-700">OPD</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-teal-700">{opd.isProcedureOnly ? "-" : opd.appointmentNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{opd.slipNumber}</td>
                    <td className="px-4 py-3 text-slate-700">{opd.opdDate}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {opd.patient?.name}
                      <br />
                      <span className="text-xs text-slate-500">{opd.patient?.mrNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{opd.doctor?.name || "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{opd.paymentMethod || "Cash"}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {opd.totalAmount === 0 ? <span className="text-green-600">Free</span> : `Rs. ${opd.totalAmount.toLocaleString()}`}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openOPD(opd)}
                        className="flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
                      >
                        <Eye size={14} />
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOPD && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">OPD Details</h3>
              <button onClick={closeDetail} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-3">
              {isAdmin && (
                <button
                  onClick={() => setShowEdit(true)}
                  className="flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
                >
                  <Lock size={16} />
                  Admin Edit
                </button>
              )}
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Printer size={16} />
                Print Slip Again
              </button>
            </div>

            {showEdit && isAdmin && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h4 className="mb-2 font-semibold text-amber-900">Admin Correction</h4>
                {editError && <p className="mb-2 text-sm text-red-600">{editError}</p>}

                {!selectedOPD.isProcedureOnly && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-4">
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Admin password"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      value={originalFee}
                      onChange={(e) => setOriginalFee(parseInt(e.target.value) || 0)}
                      placeholder="Fee"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                      placeholder="Discount"
                      disabled={isFree}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none disabled:bg-slate-100"
                    />
                    <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={isFree}
                        onChange={(e) => setIsFree(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-amber-600"
                      />
                      Free
                    </label>
                  </div>
                )}

                <div className="mb-3">
                  <p className="mb-2 text-sm font-semibold text-slate-700">Special Procedures</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {procedures.map((proc, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-sm">
                        {proc.name}: Rs. {proc.amount.toLocaleString()}
                        <button onClick={() => handleRemoveProcedure(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="relative">
                      <select
                        value={selectedCatalogId}
                        onChange={(e) => {
                          setSelectedCatalogId(e.target.value);
                          const item = procedureCatalog.find((p) => p.id === e.target.value);
                          if (item) {
                            setNewProcedureName("");
                            setNewProcedureAmount(item.defaultAmount);
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                      >
                        <option value="">Select saved</option>
                        {procedureCatalog.map((proc) => (
                          <option key={proc.id} value={proc.id}>
                            {proc.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-3 text-slate-400" size={14} />
                    </div>
                    <input
                      type="text"
                      value={newProcedureName}
                      onChange={(e) => {
                        setNewProcedureName(e.target.value);
                        setSelectedCatalogId("");
                      }}
                      placeholder="Or new name"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      value={newProcedureAmount || ""}
                      onChange={(e) => setNewProcedureAmount(parseInt(e.target.value) || 0)}
                      placeholder="Amount"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      onClick={handleAddProcedure}
                      className="flex items-center justify-center gap-1 rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700"
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <label className="text-sm font-medium text-slate-700">Payment Method:</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as "Cash" | "Online")}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option>Cash</option>
                    <option>Online</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-slate-900">
                    New Total: Rs. {calculateTotal(selectedOPD.isProcedureOnly ? 0 : (isFree ? 0 : originalFee - discount), procedures).toLocaleString()}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAdminEdit}
                      className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setShowEdit(false)}
                      className="rounded-lg border border-amber-300 px-5 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(() => {
              const patient = patients.find((p) => p.id === selectedOPD.patientId);
              const doctor = doctors.find((d) => d.id === selectedOPD.doctorId);
              if (!patient) return null;
              return (
                <div ref={printRef} className="opd-slip">
                  <div className="slip-top-bar">
                    <span><strong>MR #:</strong> {patient.mrNumber}</span>
                    <span><strong>Patient:</strong> {patient.name}</span>
                    <span className={selectedOPD.isEmergency ? "text-red-600" : "text-slate-700"}>
                      <strong>{selectedOPD.isProcedureOnly ? "PROCEDURE" : selectedOPD.isEmergency ? "EMERGENCY" : "Simple"}</strong>
                    </span>
                    {!selectedOPD.isProcedureOnly && doctor && (
                      <span><strong>Doctor:</strong> {doctor.name}</span>
                    )}
                  </div>

                  <div className="slip-main-row">
                    <div className="slip-left">
                      <p><strong>B.P:</strong> {selectedOPD.vitals?.bloodPressure || "____/____"}</p>
                      <p><strong>Temp:</strong> {selectedOPD.vitals?.temperature ? `${selectedOPD.vitals.temperature} °F` : "_____"}</p>
                      <p><strong>Pulse:</strong> {selectedOPD.vitals?.pulse || "_____"}</p>
                      <p><strong>Weight:</strong> {patient.weight > 0 ? `${patient.weight} ${patient.weightUnit}` : "_____"}</p>
                    </div>
                    <div className="slip-right">
                      <p><strong>Age:</strong> {patient.ageValue} {patient.ageUnit.toLowerCase()}</p>
                      {!selectedOPD.isProcedureOnly && (
                        <p><strong>Appointment #:</strong> {selectedOPD.appointmentNumber}</p>
                      )}
                      {selectedOPD.procedures.length > 0 && (
                        <div className="mt-2">
                          <p><strong>Procedures:</strong></p>
                          <ul className="list-disc pl-5">
                            {selectedOPD.procedures.map((p, i) => (
                              <li key={i}>{p.name} — Rs. {p.amount.toLocaleString()}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="slip-payment-row">
                    {!selectedOPD.isProcedureOnly && (
                      <span><strong>OPD Fee:</strong> Rs. {selectedOPD.fee.toLocaleString()}</span>
                    )}
                    {selectedOPD.discount > 0 && (
                      <span><strong>Discount:</strong> Rs. {selectedOPD.discount.toLocaleString()}</span>
                    )}
                    <span><strong>Payment:</strong> {selectedOPD.paymentMethod}</span>
                    <span><strong>Total:</strong> Rs. {selectedOPD.totalAmount.toLocaleString()}</span>
                  </div>

                  <div className="prescription-space">
                    <p className="prescription-label">Doctor's Prescription</p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
