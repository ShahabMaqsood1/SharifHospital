import { useState } from "react";
import { Lock, User } from "lucide-react";

interface LoginProps {
  onLogin: (username: string, password: string) => boolean;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Please enter username and password.");
      return;
    }
    const success = onLogin(username, password);
    if (!success) {
      setError("Invalid username or password, or account is inactive.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-50 via-white to-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <img src="/logo.png" alt="Sharif Hospital" className="mx-auto mb-4 h-20 w-20 rounded-2xl shadow-lg" />
          <h1 className="text-2xl font-bold text-slate-900">Sharif Hospital</h1>
          <p className="text-sm text-slate-500">Shalimar Town, Gujranwala</p>
          <p className="text-sm text-slate-500">Phone: 055 3859500</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Username</label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <User className="absolute left-3.5 top-3.5 text-slate-400" size={20} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
              <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={20} />
            </div>
          </div>

          {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-teal-600 py-3 text-lg font-bold text-white shadow-md transition-transform hover:scale-[1.02] hover:bg-teal-700"
          >
            Login
          </button>
        </form>

        <div className="mt-6 rounded-lg bg-slate-50 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">First Time Setup</p>
          <p className="mt-1">Use the admin account provided by your system administrator to log in and create users.</p>
        </div>
      </div>
    </div>
  );
}
