import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LockKeyhole, ShieldCheck, KeyRound, User, Mail, ArrowRight, Store, AlertCircle, CheckCircle } from "lucide-react";
import { api, setToken } from "../../services/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" | "setup"

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Initial Setup form state
  const [setupKey, setSetupKey] = useState("");
  const [setupName, setSetupName] = useState("");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const data = await api.adminLogin({ email, password });
      if (data.token) {
        setToken(data.token);
        navigate("/admin/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Failed to sign in. Verify your admin credentials.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (setupPassword.length < 12) {
      setError("Admin password must be at least 12 characters long.");
      setLoading(false);
      return;
    }

    try {
      await api.adminCreate({
        name: setupName.trim(),
        email: setupEmail.trim(),
        password: setupPassword,
        setupKey: setupKey.trim(),
      });

      setSuccessMessage("Admin account created successfully! You can now sign in.");
      setMode("login");
      setEmail(setupEmail);
      setPassword("");
    } catch (err) {
      setError(err.message || "Admin setup failed. Check your setup secret key.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-900">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-serif text-3xl font-extrabold text-white tracking-tight">
            Voguelane
          </Link>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#A8A29E]">
            Store Control Center & Inventory Management
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-white p-8 shadow-2xl border border-slate-100">
          {/* Mode Switcher Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === "login"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Admin Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("setup");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === "setup"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Initial Store Setup
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 p-3.5 text-xs text-rose-700 border border-rose-200 flex items-start gap-2.5">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-700 border border-emerald-200 flex items-start gap-2.5">
              <CheckCircle size={17} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Success</p>
                <p>{successMessage}</p>
              </div>
            </div>
          )}

          {mode === "login" ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="admin@store.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full !h-12 mt-2 font-bold shadow-lg shadow-blue-600/20"
              >
                {loading ? "Verifying..." : "Sign In to Admin"}
              </button>
            </form>
          ) : (
            /* First-time Setup Form */
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="rounded-xl bg-blue-50/60 p-3 text-xs text-blue-900 border border-blue-200">
                <p className="font-bold">First-Time Admin Registration</p>
                <p className="mt-0.5">
                  Provide your private <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">ADMIN_SETUP_KEY</code> from the backend <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">.env</code> file.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Admin Setup Key <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="Backend ADMIN_SETUP_KEY"
                    value={setupKey}
                    onChange={(e) => setSetupKey(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Administrator Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Store Owner"
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Admin Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="admin@store.com"
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Password (min 12 chars) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={12}
                    placeholder="At least 12 characters"
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="input pl-10 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full !h-12 mt-2 font-bold shadow-lg shadow-blue-600/20"
              >
                {loading ? "Creating Admin..." : "Initialize Admin Account"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
            >
              ← Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}