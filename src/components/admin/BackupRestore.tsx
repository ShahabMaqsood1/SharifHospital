import { useEffect, useState } from "react";
import { Download, Upload, Database, Clock } from "lucide-react";
import type { BackupData } from "../../types";
import { exportAllData, getBackups, restoreBackup } from "../../storage";
import GoogleDriveBackup from "../GoogleDriveBackup";

interface BackupRestoreProps {
  onRestore: () => void;
}

export default function BackupRestore({ onRestore }: BackupRestoreProps) {
  const [backups, setBackups] = useState<{ timestamp: string; size: number }[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setBackups(getBackups());
  }, []);

  const handleDownloadBackup = () => {
    const backup = exportAllData();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sharif-hospital-backup-${backup.createdAt.split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackups(getBackups());
    setMessage("Backup downloaded successfully.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const backup: BackupData = JSON.parse(event.target?.result as string);
        if (!backup.version || !backup.patients || !backup.opds) {
          throw new Error("Invalid backup file.");
        }
        if (confirm("This will replace all current data with the backup. Are you sure?")) {
          restoreBackup(backup);
          onRestore();
          setBackups(getBackups());
          setMessage("Backup restored successfully. Please refresh if needed.");
        }
      } catch (error) {
        alert("Invalid backup file. Please select a valid JSON backup.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Backup & Restore</h2>
        <p className="text-sm text-slate-500">Keep daily backups and restore data when needed.</p>
      </div>

      {message && (
        <div className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">{message}</div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <Download size={24} />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-slate-900">Download Backup</h3>
          <p className="mb-4 text-sm text-slate-500">
            Export all hospital data as a JSON file to your computer or Google Drive synced folder.
          </p>
          <button
            onClick={handleDownloadBackup}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-3 font-medium text-white hover:bg-teal-700"
          >
            <Download size={18} />
            Download Backup Now
          </button>
        </div>

        <GoogleDriveBackup />

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Upload size={24} />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-slate-900">Restore Backup</h3>
          <p className="mb-4 text-sm text-slate-500">
            Restore all data from a previously downloaded JSON backup file.
          </p>
          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-600 hover:border-teal-400 hover:text-teal-600">
            <Upload size={18} />
            Select Backup File
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <Clock size={18} />
            Recent Backups
          </h3>
        </div>
        <div className="p-2">
          {backups.length === 0 ? (
            <p className="p-4 text-center text-sm text-slate-500">No backups yet. Download your first backup above.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {backups.slice(0, 10).map((backup, index) => (
                <li key={index} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Database size={16} className="text-slate-400" />
                    <span className="text-sm text-slate-700">{new Date(backup.timestamp).toLocaleString()}</span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {formatSize(backup.size)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
        <p className="font-semibold">Daily Backup Tip:</p>
        <p>
          Set up a daily reminder to download a backup. In the future, this can be automated to save backups to a
          server or cloud storage.
        </p>
      </div>
    </div>
  );
}
