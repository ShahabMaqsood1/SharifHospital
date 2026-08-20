import { Pill } from "lucide-react";

export default function Pharmacy() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Pharmacy Module</h2>
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-700">
          <Pill size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Coming Soon</h3>
        <p className="mt-2 text-slate-500 max-w-md mx-auto">
          Pharmacy module will include medicine sales, stock management, prescriptions from doctors,
          and billing. This placeholder is ready for future development.
        </p>
      </div>
    </div>
  );
}
