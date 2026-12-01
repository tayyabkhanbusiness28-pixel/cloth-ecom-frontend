import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Layers,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Store,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { api, removeToken } from "../../services/api";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Layers },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    api.adminVerify()
      .then((data) => {
        if (!active) return;
        setAuthorized(true);
        setAdminProfile(data.admin || { name: "Administrator" });
      })
      .catch(() => {
        if (!active) return;
        removeToken();
        navigate("/admin/login", { replace: true });
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleLogout() {
    try {
      await api.adminLogout();
    } catch {
      // Clean token even if backend request fails
    } finally {
      removeToken();
      navigate("/admin/login", { replace: true });
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-400">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-slate-100 lg:flex text-slate-900">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin/dashboard" className="flex items-center gap-2 font-serif text-2xl font-bold tracking-tight text-white">
            Voguelane <span className="text-xs font-sans font-bold text-[#C89B3C] uppercase tracking-wider ml-1">Admin</span>
          </Link>
          <button
            className="rounded-lg p-2 text-slate-400 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1.5 p-4">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Store Management
          </div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Admin profile & logout */}
        <div className="border-t border-white/10 p-4 space-y-3">
          {adminProfile && (
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/30 text-blue-400">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{adminProfile.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{adminProfile.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-500/20 transition"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Top Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <button
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <div className="hidden sm:block">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Control Panel
            </span>
            <p className="text-sm font-bold text-slate-800">
              Welcome back, {adminProfile?.name || "Admin"}
            </p>
          </div>

          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
          >
            <ExternalLink size={14} className="text-blue-600" />
            <span>Open Storefront</span>
          </Link>
        </header>

        {/* Routed Admin Page Body */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}