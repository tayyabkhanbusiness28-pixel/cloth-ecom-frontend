import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LockKeyhole, KeyRound, User, Mail, AlertCircle, CheckCircle } from "lucide-react";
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
    <main className="neumorphic-page flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-[380px]">
        {/* Card */}
        <div className="neumorphic px-8 py-10 text-center">
          <h1
            className="text-3xl font-bold tracking-tight text-[#2d3436] mb-7"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {mode === "login" ? "Login" : "Setup"}
          </h1>

          {/* Mode Switcher Tabs */}
          <div className="neumorphic-inset flex p-1.5 mb-7">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-[16px] py-2 text-xs font-semibold transition-all ${
                mode === "login"
                  ? "neumorphic text-[#1f2937]"
                  : "text-[#64748b] hover:text-[#1f2937]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("setup");
                setError("");
              }}
              className={`flex-1 rounded-[16px] py-2 text-xs font-semibold transition-all ${
                mode === "setup"
                  ? "neumorphic text-[#1f2937]"
                  : "text-[#64748b] hover:text-[#1f2937]"
              }`}
            >
              Store Setup
            </button>
          </div>

          {error && (
            <div className="neumorphic-inset mb-6 px-4 py-3 text-left text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-600" />
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="neumorphic-inset mb-6 px-4 py-3 text-left text-xs text-emerald-700 flex items-start gap-2.5">
              <CheckCircle size={16} className="shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <p className="font-bold">Success</p>
                <p>{successMessage}</p>
              </div>
            </div>
          )}

          {mode === "login" ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="email"
                  required
                  aria-label="Admin Email"
                  placeholder="Username / Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="relative">
                <LockKeyhole
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="password"
                  required
                  aria-label="Admin Password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="neumorphic-button"
                >
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </div>
            </form>
          ) : (
            /* First-time Setup Form */
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="relative">
                <KeyRound
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="password"
                  required
                  aria-label="Admin Setup Key"
                  placeholder="Backend ADMIN_SETUP_KEY"
                  value={setupKey}
                  onChange={(e) => setSetupKey(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="relative">
                <User
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="text"
                  required
                  aria-label="Administrator Name"
                  placeholder="Administrator Name"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="email"
                  required
                  aria-label="Admin Email Address"
                  placeholder="Admin Email"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="relative">
                <LockKeyhole
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]"
                />
                <input
                  type="password"
                  required
                  minLength={12}
                  aria-label="Password"
                  placeholder="Password (min 12 chars)"
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="neumorphic-input !pl-11"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="neumorphic-button"
                >
                  {loading ? "Creating..." : "Create Admin"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-7 pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748b] hover:text-[#1f2937] transition"
            >
              ← Return to Voguelane Store
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}