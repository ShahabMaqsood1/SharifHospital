import { useEffect, useState } from "react";
import { Cloud, CheckCircle, AlertCircle } from "lucide-react";
import { exportAllData } from "../storage";

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = ""; // Paste your Google OAuth Client ID here

export default function GoogleDriveBackup() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    if (document.getElementById("google-gis-script")) {
      setScriptLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "google-gis-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setScriptLoaded(false);
    document.body.appendChild(script);
  }, []);

  const uploadToDrive = async (accessToken: string, backup: object) => {
    const fileName = `sharif-hospital-backup-${new Date().toISOString().split("T")[0]}.json`;
    const fileContent = JSON.stringify(backup, null, 2);
    const blob = new Blob([fileContent], { type: "application/json" });
    const metadata = { name: fileName, mimeType: "application/json" };

    const form = new FormData();
    form.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    form.append("file", blob);

    const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }
  };

  const handleBackup = () => {
    if (!GOOGLE_CLIENT_ID) {
      setStatus("error");
      setMessage("Google Drive is not configured. Please follow the setup guide.");
      return;
    }
    if (!window.google || !scriptLoaded) {
      setStatus("error");
      setMessage("Google Identity Services script is still loading. Please wait a moment and try again.");
      return;
    }

    setStatus("loading");
    setMessage("");

    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: async (response) => {
        if (response.error || !response.access_token) {
          setStatus("error");
          setMessage("Google authorization failed or was cancelled.");
          return;
        }
        try {
          const backup = exportAllData();
          await uploadToDrive(response.access_token, backup);
          setStatus("success");
          setMessage("Backup uploaded to Google Drive successfully.");
        } catch (error) {
          setStatus("error");
          setMessage(error instanceof Error ? error.message : "Upload failed.");
        }
      },
    });

    client.requestAccessToken();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        <Cloud size={24} />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-slate-900">Backup to Google Drive</h3>
      <p className="mb-4 text-sm text-slate-500">
        Upload a backup directly to Google Drive. Requires Google Cloud setup.
      </p>

      {status !== "idle" && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${
            status === "success"
              ? "bg-green-50 text-green-700"
              : status === "error"
              ? "bg-red-50 text-red-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {status === "success" ? <CheckCircle size={16} /> : status === "error" ? <AlertCircle size={16} /> : <Cloud size={16} />}
          {status === "loading" ? "Uploading backup..." : message}
        </div>
      )}

      <button
        onClick={handleBackup}
        disabled={status === "loading"}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        <Cloud size={18} />
        Upload to Google Drive
      </button>

      {!GOOGLE_CLIENT_ID && (
        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">Setup Required</p>
          <ol className="mt-1 list-decimal pl-4 space-y-1">
            <li>Go to Google Cloud Console.</li>
            <li>Create a project and enable Google Drive API.</li>
            <li>Create OAuth 2.0 Client ID (Web application).</li>
            <li>Add <code>http://localhost:8080</code> as authorized JavaScript origin.</li>
            <li>Paste the Client ID into <code>src/components/GoogleDriveBackup.tsx</code>.</li>
            <li>Rebuild with Docker.</li>
          </ol>
        </div>
      )}
    </div>
  );
}
