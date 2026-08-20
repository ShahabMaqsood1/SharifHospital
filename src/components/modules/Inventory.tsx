import { Package } from "lucide-react";

export default function Inventory() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Inventory Module</h2>
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-700">
          <Package size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Coming Soon</h3>
        <p className="mt-2 text-slate-500 max-w-md mx-auto">
          Inventory module will include stock management, purchase orders, suppliers, low-stock alerts,
          and consumption tracking for pharmacy and hospital supplies.
        </p>
      </div>
    </div>
  );
}
