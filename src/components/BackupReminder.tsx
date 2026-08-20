import { useEffect, useState } from "react";
import { Database, X, Download } from "lucide-react";
import { exportAllData, isBackupDue, setLastBackupTime } from "../storage";

export default function BackupReminder() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isBackupDue(24)) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const handleBackup = () => {
    const backup = exportAllData();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sharif-hospital-backup-${backup.createdAt.split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setLastBackupTime(new Date().toISOString());
    setShow(false);
  };

  const handleDismiss = () => {
    setShow(false);
  };

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
          <Database size={20} />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-amber-900">Daily Backup Reminder</h4>
          <p className="mt-1 text-sm text-amber-800">
            It has been more than 24 hours since your last backup. Please download a backup now to keep your
            hospital data safe on your drive.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              onClick={handleBackup}
              className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
            >
              <Download size={16} />
              Download Backup Now
            </button>
            <button
              onClick={handleDismiss}
              className="flex items-center gap-2 rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
            >
              <X size={16} />
              Remind Me Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
