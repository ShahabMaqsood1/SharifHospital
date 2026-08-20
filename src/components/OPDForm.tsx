import { useEffect, useMemo, useRef, useState } from "react";
import { Search, UserPlus, Printer, RotateCcw, CheckCircle, Phone, Lock, AlertCircle, Plus, Trash2, ChevronDown } from "lucide-react";
import type { Doctor, OPDRecord, OPDVitals, Patient, ProcedureCatalogItem, SpecialProcedure } from "../types";
import { generateAppointmentNumber, generateMRNumber, generateSlipNumber, getProcedures, saveProcedures } from "../storage";

interface OPDFormProps {
  patients: Patient[];
  doctors: Doctor[];
  currentUserName: string;
  isAdmin: boolean;
  onSavePatient: (patient: Patient) => void;
  onSaveOPD: (opd: OPDRecord) => void;
  onUpdateOPD?: (opd: OPDRecord) => void;
}

const emptyPatient: Omit<Patient, "id" | "mrNumber" | "createdAt"> = {
  name: "",
  fatherHusbandName: "",
  phone: "",
  cnic: "",
  ageValue: 0,
  ageUnit: "Years",
  weight: 0,
  weightUnit: "kg",
  gender: "Male",
  address: "",
};

const emptyVitals: OPDVitals = {
  weight: undefined,
  bloodPressure: "",
  temperature: undefined,
  pulse: undefined,
};

export default function OPDForm({
  patients,
  doctors,
  currentUserName,
  isAdmin,
  onSavePatient,
  onSaveOPD,
  onUpdateOPD,
}: OPDFormProps) {
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [newPatient, setNewPatient] = useState(emptyPatient);
  const [doctorId, setDoctorId] = useState("");
  const [originalFee, setOriginalFee] = useState(0);
  const [fee, setFee] = useState(0);
  const [isProcedureOnly, setIsProcedureOnly] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [isFree, setIsFree] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountReason, setDiscountReason] = useState("");
  const [procedures, setProcedures] = useState<SpecialProcedure[]>([]);
  const [procedureCatalog, setProcedureCatalog] = useState<ProcedureCatalogItem[]>([]);
  const [selectedCatalogId, setSelectedCatalogId] = useState("");
  const [newProcedureName, setNewProcedureName] = useState("");
  const [newProcedureAmount, setNewProcedureAmount] = useState(0);
  const [vitals, setVitals] = useState(emptyVitals);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Online">("Cash");
  const [generatedOPD, setGeneratedOPD] = useState<OPDRecord | null>(null);
  const [showEditPrice, setShowEditPrice] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [editError, setEditError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const activeDoctors = useMemo(() => doctors.filter((d) => d.active), [doctors]);

  useEffect(() => {
    setProcedureCatalog(getProcedures());
  }, []);

  const searchResults = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    return patients.filter(
      (p) =>
        p.phone.includes(term) ||
        p.mrNumber.toLowerCase().includes(term) ||
        p.name.toLowerCase().includes(term) ||
        p.cnic.includes(term)
    );
  }, [search, patients]);

  const patientsByPhone = useMemo(() => {
    if (!selectedPatient) return [];
    return patients.filter((p) => p.phone === selectedPatient.phone && p.id !== selectedPatient.id);
  }, [selectedPatient, patients]);

  useEffect(() => {
    const doctor = doctors.find((d) => d.id === doctorId);
    if (doctor && !isProcedureOnly) {
      setOriginalFee(doctor.fee);
      if (!isEmergency && !isFree) setFee(doctor.fee);
    }
  }, [doctorId, doctors, isEmergency, isFree, isProcedureOnly]);

  useEffect(() => {
    if (isFree) {
      setFee(0);
    } else if (!isEmergency && !isProcedureOnly) {
      const calculated = Math.max(0, originalFee - discount);
      setFee(calculated);
    }
  }, [isFree, originalFee, discount, isEmergency, isProcedureOnly]);

  const calculateTotal = (opdFee: number, procs: SpecialProcedure[]) => {
    return opdFee + procs.reduce((sum, p) => sum + p.amount, 0);
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsNewPatient(false);
    setSearch("");
  };

  const handleCreateNew = () => {
    setSelectedPatient(null);
    setIsNewPatient(true);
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

  const validateAndGenerateSlip = () => {
    let patient = selectedPatient;
    if (isNewPatient) {
      if (!newPatient.name || !newPatient.phone || !newPatient.ageValue) {
        alert("Please fill patient name, phone number, and age.");
        return;
      }
      patient = {
        ...newPatient,
        id: crypto.randomUUID(),
        mrNumber: generateMRNumber(),
        createdAt: new Date().toISOString(),
      };
      onSavePatient(patient);
    }

    if (!patient) {
      alert("Please select or create a patient.");
      return;
    }

    if (!isProcedureOnly && !doctorId) {
      alert("Please select a doctor or choose Procedure Only.");
      return;
    }

    if (isProcedureOnly && procedures.length === 0) {
      alert("Please add at least one procedure.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const appointmentNumber = isProcedureOnly ? 0 : generateAppointmentNumber(doctorId, today);
    const opdFee = isFree || isProcedureOnly ? 0 : fee;

    const opd: OPDRecord = {
      id: crypto.randomUUID(),
      patientId: patient.id,
      doctorId: isProcedureOnly ? "" : doctorId,
      appointmentNumber,
      originalFee: isProcedureOnly ? 0 : originalFee,
      fee: opdFee,
      isProcedureOnly,
      isEmergency,
      isFree: isFree || isProcedureOnly,
      discount: isProcedureOnly ? 0 : discount,
      discountReason: isProcedureOnly ? "" : discountReason,
      procedures,
      totalAmount: calculateTotal(opdFee, procedures),
      paymentMethod,
      opdDate: today,
      slipNumber: generateSlipNumber(),
      status: isProcedureOnly ? "Completed" : "Waiting",
      vitals,
      notes,
      createdAt: new Date().toISOString(),
      createdBy: currentUserName,
    };
    onSaveOPD(opd);
    setGeneratedOPD(opd);
  };

  const handleAdminPriceEdit = () => {
    setEditError("");
    if (adminPassword !== "admin123") {
      setEditError("Incorrect admin password.");
      return;
    }
    if (!generatedOPD || !onUpdateOPD) return;

    const fee = isFree ? 0 : originalFee - discount;
    const updated: OPDRecord = {
      ...generatedOPD,
      originalFee,
      fee,
      isFree,
      discount,
      discountReason,
      totalAmount: calculateTotal(fee, generatedOPD.procedures),
      paymentMethod,
      modifiedBy: currentUserName,
      modifiedAt: new Date().toISOString(),
    };
    onUpdateOPD(updated);
    setGeneratedOPD(updated);
    setShowEditPrice(false);
    setAdminPassword("");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setSearch("");
    setSelectedPatient(null);
    setIsNewPatient(false);
    setNewPatient(emptyPatient);
    setDoctorId("");
    setOriginalFee(0);
    setFee(0);
    setIsProcedureOnly(false);
    setIsEmergency(false);
    setIsFree(false);
    setDiscount(0);
    setDiscountReason("");
    setProcedures([]);
    setSelectedCatalogId("");
    setNewProcedureName("");
    setNewProcedureAmount(0);
    setVitals(emptyVitals);
    setNotes("");
    setPaymentMethod("Cash");
    setGeneratedOPD(null);
    setShowEditPrice(false);
    setAdminPassword("");
    setEditError("");
  };

  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const displayPatient = generatedOPD
    ? patients.find((p) => p.id === generatedOPD.patientId) || selectedPatient
    : selectedPatient;
  const displayDoctor = generatedOPD ? doctors.find((d) => d.id === generatedOPD.doctorId) : selectedDoctor;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Create OPD Slip</h2>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {!generatedOPD && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Search size={20} className="text-teal-600" />
              Search Patient
            </h3>
            <p className="mb-3 text-sm text-slate-600">Search by phone number, MR number, patient name, or CNIC.</p>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Enter phone / MR number / name..."
                className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 text-base focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <Search className="absolute left-3.5 top-3.5 text-slate-400" size={20} />
            </div>

            {search.trim() && (
              <div className="mt-4 rounded-lg border border-slate-200">
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-slate-500">
                    No patient found.
                    <button onClick={handleCreateNew} className="ml-2 font-medium text-teal-600 hover:underline">
                      Create new patient
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {searchResults.map((patient) => (
                      <li
                        key={patient.id}
                        onClick={() => handleSelectPatient(patient)}
                        className="flex cursor-pointer items-center justify-between p-4 hover:bg-teal-50"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{patient.name}</p>
                          <p className="text-sm text-slate-500">
                            {patient.mrNumber} • {patient.phone} • {patient.gender}, {patient.ageValue} {patient.ageUnit.toLowerCase()}
                          </p>
                        </div>
                        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-700">Select</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {!isNewPatient && !search.trim() && !selectedPatient && (
              <button
                onClick={handleCreateNew}
                className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-600 hover:border-teal-400 hover:text-teal-600"
              >
                <UserPlus size={18} />
                New Patient (No previous record)
              </button>
            )}
          </div>

          {selectedPatient && (
            <div className="rounded-xl border border-teal-100 bg-teal-50 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="text-lg font-bold text-slate-900">{selectedPatient.name}</h4>
                  <p className="text-sm text-slate-600">
                    MR #: <span className="font-semibold text-slate-900">{selectedPatient.mrNumber}</span> • Phone: {selectedPatient.phone} • {selectedPatient.gender}, {selectedPatient.ageValue} {selectedPatient.ageUnit.toLowerCase()}
                  </p>
                  {selectedPatient.weight > 0 && (
                    <p className="text-sm text-slate-600">
                      Weight: <span className="font-semibold">{selectedPatient.weight} {selectedPatient.weightUnit}</span>
                    </p>
                  )}
                  {selectedPatient.fatherHusbandName && <p className="text-sm text-slate-600">S/O / W/O: {selectedPatient.fatherHusbandName}</p>}
                </div>
                <button onClick={() => setSelectedPatient(null)} className="text-sm text-teal-700 hover:underline">
                  Change
                </button>
              </div>

              {patientsByPhone.length > 0 && (
                <div className="mt-4 rounded-lg border border-teal-200 bg-white p-4">
                  <p className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Phone size={16} className="text-teal-600" />
                    Other patients on this phone number ({patientsByPhone.length}):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {patientsByPhone.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => handleSelectPatient(p)}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700 hover:border-teal-300 hover:bg-teal-50"
                      >
                        {p.name} ({p.mrNumber})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isNewPatient && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">New Patient Registration</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Patient Name *</label>
                  <input
                    type="text"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">S/O or W/O Name</label>
                  <input
                    type="text"
                    value={newPatient.fatherHusbandName}
                    onChange={(e) => setNewPatient({ ...newPatient, fatherHusbandName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    placeholder="Father / Husband name"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Phone Number *</label>
                  <input
                    type="text"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    placeholder="03XX XXXXXXX"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">CNIC</label>
                  <input
                    type="text"
                    value={newPatient.cnic}
                    onChange={(e) => setNewPatient({ ...newPatient, cnic: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    placeholder="XXXXX-XXXXXXX-X"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Age *</label>
                    <input
                      type="number"
                      value={newPatient.ageValue || ""}
                      onChange={(e) => setNewPatient({ ...newPatient, ageValue: parseInt(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                      placeholder="e.g. 2"
                    />
                  </div>
                  <div className="w-32">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Unit</label>
                    <select
                      value={newPatient.ageUnit}
                      onChange={(e) => setNewPatient({ ...newPatient, ageUnit: e.target.value as Patient["ageUnit"] })}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    >
                      <option>Days</option>
                      <option>Months</option>
                      <option>Years</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Weight</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newPatient.weight || ""}
                      onChange={(e) => setNewPatient({ ...newPatient, weight: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                      placeholder="e.g. 3.5"
                    />
                  </div>
                  <div className="w-28">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Unit</label>
                    <select
                      value={newPatient.weightUnit}
                      onChange={(e) => setNewPatient({ ...newPatient, weightUnit: e.target.value as Patient["weightUnit"] })}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    >
                      <option value="kg">kg</option>
                      <option value="lbs">lbs</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Gender</label>
                  <select
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value as Patient["gender"] })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
                  <input
                    type="text"
                    value={newPatient.address}
                    onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    placeholder="Patient address"
                  />
                </div>
              </div>
            </div>
          )}

          {(selectedPatient || isNewPatient) && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-6 rounded-lg border border-slate-100 bg-slate-50 p-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isProcedureOnly}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsProcedureOnly(checked);
                      if (checked) {
                        setDoctorId("");
                        setIsEmergency(false);
                        setIsFree(false);
                        setFee(0);
                        setOriginalFee(0);
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-sm font-medium text-blue-700">Procedure Only (No Doctor Visit)</span>
                </label>

                {!isProcedureOnly && (
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isEmergency}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setIsEmergency(checked);
                        if (checked) setIsFree(false);
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-red-600"
                    />
                    <span className="flex items-center gap-1 text-sm font-medium text-red-700">
                      <AlertCircle size={16} />
                      Emergency Patient
                    </span>
                  </label>
                )}

                {!isProcedureOnly && (
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isFree}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setIsFree(checked);
                        if (checked) {
                          setIsEmergency(false);
                          setFee(0);
                        }
                      }}
                      disabled={!selectedDoctor?.allowsFreeOPD}
                      className="h-4 w-4 rounded border-slate-300 text-teal-600 disabled:opacity-50"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      Free OPD {selectedDoctor && !selectedDoctor.allowsFreeOPD && "(Not allowed)"}
                    </span>
                  </label>
                )}
              </div>

              {!isProcedureOnly && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Select Doctor *</label>
                    <select
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                    >
                      <option value="">-- Select Doctor --</option>
                      {activeDoctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name} ({doctor.type}) — Rs. {doctor.fee}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">OPD Fee (Rs.)</label>
                    <input
                      type="number"
                      value={fee}
                      onChange={(e) => {
                        if (isEmergency) setFee(parseInt(e.target.value) || 0);
                      }}
                      disabled={!isEmergency}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 font-bold focus:border-teal-500 focus:outline-none disabled:bg-slate-100"
                    />
                    {isEmergency && <p className="mt-1 text-xs text-red-600">Emergency fee can be edited</p>}
                  </div>
                  {!isEmergency && !isFree && (
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">Discount (Rs.)</label>
                      <input
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Plus size={18} className="text-teal-600" />
                  Add Procedures
                </h4>

                {procedures.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {procedures.map((proc, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2 rounded-lg bg-teal-50 border border-teal-200 px-3 py-1.5 text-sm">
                        {proc.name}: Rs. {proc.amount.toLocaleString()}
                        <button onClick={() => handleRemoveProcedure(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid gap-3 rounded-lg border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="relative">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Saved Procedures</label>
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
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                    >
                      <option value="">-- Select --</option>
                      {procedureCatalog.map((proc) => (
                        <option key={proc.id} value={proc.id}>
                          {proc.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-8 text-slate-400" size={14} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Or New Procedure Name</label>
                    <input
                      type="text"
                      value={newProcedureName}
                      onChange={(e) => {
                        setNewProcedureName(e.target.value);
                        setSelectedCatalogId("");
                      }}
                      placeholder="e.g. Dressing"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Procedure Payment</label>
                    <input
                      type="number"
                      value={newProcedureAmount || ""}
                      onChange={(e) => setNewProcedureAmount(parseInt(e.target.value) || 0)}
                      placeholder="Amount"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleAddProcedure}
                      className="flex w-full items-center justify-center gap-1 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  New procedure names will be saved automatically for future use.
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-slate-700">Basic Vitals</h4>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    value={vitals.bloodPressure || ""}
                    onChange={(e) => setVitals({ ...vitals, bloodPressure: e.target.value })}
                    placeholder="Blood Pressure"
                    className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={vitals.temperature || ""}
                    onChange={(e) => setVitals({ ...vitals, temperature: parseFloat(e.target.value) || undefined })}
                    placeholder="Temperature (°C)"
                    className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  />
                  <input
                    type="number"
                    value={vitals.pulse || ""}
                    onChange={(e) => setVitals({ ...vitals, pulse: parseInt(e.target.value) || undefined })}
                    placeholder="Pulse"
                    className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={vitals.weight || ""}
                    onChange={(e) => setVitals({ ...vitals, weight: parseFloat(e.target.value) || undefined })}
                    placeholder="Weight (kg)"
                    className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Notes / Complaint</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Patient complaint or notes"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                />
              </div>

              <div className="grid gap-4 rounded-lg border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as "Cash" | "Online")}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                  >
                    <option>Cash</option>
                    <option>Online</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <p className="text-lg font-bold text-slate-900">
                    Total: Rs. {calculateTotal(isProcedureOnly ? 0 : fee, procedures).toLocaleString()}
                  </p>
                </div>
              </div>

              <button
                onClick={validateAndGenerateSlip}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-4 text-lg font-bold text-white shadow-md transition-transform hover:scale-[1.01] hover:bg-teal-700"
              >
                <CheckCircle size={22} />
                Generate OPD Slip
              </button>
            </div>
          )}
        </>
      )}

      {generatedOPD && displayPatient && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle size={24} />
              <span className="text-lg font-bold">OPD Slip Generated Successfully</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {isAdmin && (
                <button
                  onClick={() => setShowEditPrice(true)}
                  className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 font-semibold text-amber-700 hover:bg-amber-100"
                >
                  <Lock size={18} />
                  Admin Edit
                </button>
              )}
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow hover:bg-slate-800"
              >
                <Printer size={20} />
                Print Slip
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw size={20} />
                New Slip
              </button>
            </div>
          </div>

          {showEditPrice && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <h4 className="mb-3 font-semibold text-amber-900">Admin Price Correction</h4>
              <p className="mb-3 text-sm text-amber-800">
                Receptionists cannot change prices after OPD is created. Enter admin password to make correction.
              </p>
              {editError && <p className="mb-3 text-sm text-red-600">{editError}</p>}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Admin password"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={originalFee}
                  onChange={(e) => setOriginalFee(parseInt(e.target.value) || 0)}
                  placeholder="Correct fee"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="Discount"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-amber-500 focus:outline-none"
                />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as "Cash" | "Online")}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 focus:border-amber-500 focus:outline-none"
                >
                  <option>Cash</option>
                  <option>Online</option>
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={handleAdminPriceEdit}
                    className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700"
                  >
                    Apply
                  </button>
                  <button
                    onClick={() => setShowEditPrice(false)}
                    className="rounded-lg border border-amber-300 px-4 py-2 font-medium text-amber-700 hover:bg-amber-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <div ref={printRef} className="opd-slip">
            <div className="slip-top-bar">
              <span><strong>MR #:</strong> {displayPatient.mrNumber}</span>
              <span><strong>Patient:</strong> {displayPatient.name}</span>
              <span className={generatedOPD.isEmergency ? "text-red-600" : "text-slate-700"}>
                <strong>{generatedOPD.isProcedureOnly ? "PROCEDURE" : generatedOPD.isEmergency ? "EMERGENCY" : "Simple"}</strong>
              </span>
              {!generatedOPD.isProcedureOnly && displayDoctor && (
                <span><strong>Doctor:</strong> {displayDoctor.name}</span>
              )}
            </div>

            <div className="slip-main-row">
              <div className="slip-left">
                <p><strong>B.P:</strong> {vitals.bloodPressure || "____/____"}</p>
                <p><strong>Temp:</strong> {vitals.temperature ? `${vitals.temperature} °F` : "_____"}</p>
                <p><strong>Pulse:</strong> {vitals.pulse || "_____"}</p>
                <p><strong>Weight:</strong> {displayPatient.weight > 0 ? `${displayPatient.weight} ${displayPatient.weightUnit}` : "_____"}</p>
              </div>
              <div className="slip-right">
                <p><strong>Age:</strong> {displayPatient.ageValue} {displayPatient.ageUnit.toLowerCase()}</p>
                {!generatedOPD.isProcedureOnly && (
                  <p><strong>Appointment #:</strong> {generatedOPD.appointmentNumber}</p>
                )}
                {generatedOPD.procedures.length > 0 && (
                  <div className="mt-2">
                    <p><strong>Procedures:</strong></p>
                    <ul className="list-disc pl-5">
                      {generatedOPD.procedures.map((p, i) => (
                        <li key={i}>{p.name} — Rs. {p.amount.toLocaleString()}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="slip-payment-row">
              {!generatedOPD.isProcedureOnly && (
                <span><strong>OPD Fee:</strong> Rs. {generatedOPD.fee.toLocaleString()}</span>
              )}
              {generatedOPD.discount > 0 && (
                <span><strong>Discount:</strong> Rs. {generatedOPD.discount.toLocaleString()}</span>
              )}
              <span><strong>Payment:</strong> {generatedOPD.paymentMethod}</span>
              <span><strong>Total:</strong> Rs. {generatedOPD.totalAmount.toLocaleString()}</span>
            </div>

            <div className="prescription-space">
              <p className="prescription-label">Doctor's Prescription</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
