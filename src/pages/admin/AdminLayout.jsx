import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Layers,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Search,
  Award,
  Clock,
} from "lucide-react";
import { api, removeToken } from "../../services/api";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Workspace" },
  { to: "/admin/products", label: "Products", icon: Package, section: "Catalog" },
  { to: "/admin/categories", label: "Categories", icon: Layers, section: "Catalog" },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList, section: "Sales & Ledger" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickJump, setQuickJump] = useState("");
  const [revenueStat, setRevenueStat] = useState(null);

  useEffect(() => {
    let active = true;

    api.adminVerify()
      .then((data) => {
        if (!active) return;
        setAuthorized(true);
        setAdminProfile(data.admin || { name: "Administrator" });

        return api.dashboard().then((dash) => {
          if (active && dash?.statistics) {
            setRevenueStat(dash.statistics);
          }
        }).catch(() => {});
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

  function handleQuickSearch(e) {
    e.preventDefault();
    const q = quickJump.trim().toLowerCase();
    if (!q) return;
    if (q.includes("ord")) navigate("/admin/orders");
    else if (q.includes("cat")) navigate("/admin/categories");
    else if (q.includes("dash") || q.includes("home")) navigate("/admin/dashboard");
    else navigate("/admin/products");
    setQuickJump("");
  }

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const adminInitials = (adminProfile?.name || "A")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (checking) {
    return (
      <div className="folio-desk flex min-h-screen items-center justify-center p-4">
        <div className="folio-paper px-10 py-8 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#2d5a3c] border-r-transparent" />
          <p className="mt-3 text-sm font-semibold text-[#4b3224]">
            Opening Voguelane Ledger...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="folio-desk min-h-screen flex text-[#261c17]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-[#1e120c]/55 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* Rich Dark Espresso Leather Sidebar */}
      <aside
        className={`folio-leather fixed inset-y-0 left-0 z-50 flex w-64 flex-col text-[#efe6d6] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#e2b96f] to-[#b58333] text-[#26160d] font-serif text-lg font-black shadow-md">
              V
            </div>
            <div className="leading-tight">
              <span className="font-serif text-xl font-bold tracking-tight text-[#faf4e8] block">
                Voguelane
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#c7af97]">
                Admin Folio
              </span>
            </div>
          </Link>

          <button
            className="rounded-lg bg-white/10 p-1.5 text-[#efe6d6] hover:bg-white/20 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 p-3.5 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9b806d]">
            Store Ledger
          </div>

          {navItems.map(({ to, label, icon: Icon }) => {
            const pendingCount =
              to === "/admin/orders" && revenueStat?.pendingOrders
                ? revenueStat.pendingOrders
                : null;

            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#f8f4ea] text-[#2a1a12] shadow-[0_4px_12px_rgba(0,0,0,0.32)]"
                      : "text-[#cbb9a6] hover:bg-white/8 hover:text-[#faf4e8]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        size={17}
                        className={isActive ? "text-[#2d5a3c]" : "text-[#b69c84]"}
                      />
                      <span>{label}</span>
                    </span>
                    {pendingCount ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? "bg-[#9e2228] text-white"
                            : "bg-[#9e2228]/85 text-white"
                        }`}
                      >
                        {pendingCount}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Revenue Quota Paper Card inside Leather Sidebar */}
        <div className="p-3.5 space-y-3 border-t border-white/10">
          <div className="rounded-xl bg-[#f6f1e5] p-3.5 text-[#2a1a12] shadow-md">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#7c6555]">
              <span>Store Revenue</span>
              <Award size={13} className="text-[#b58333]" />
            </div>
            <p className="mt-1 font-serif text-lg font-extrabold text-[#24160f]">
              Rs. {Number(revenueStat?.revenue || 0).toLocaleString()}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#dfd6c4]">
              <div
                className="h-full rounded-full bg-[#2d5a3c]"
                style={{
                  width: `${
                    revenueStat?.totalOrders
                      ? Math.min(
                          100,
                          Math.max(
                            20,
                            Math.round(
                              ((revenueStat.deliveredOrders || 0) /
                                revenueStat.totalOrders) *
                                100
                            )
                          )
                        )
                      : 35
                  }%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] font-medium text-[#7c6555]">
              {revenueStat?.deliveredOrders || 0} of {revenueStat?.totalOrders || 0} orders delivered
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-[#e6d5c3] hover:bg-white/15 hover:text-white transition cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Cream Desk Workspace */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Top Paper Toolbar */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-[#d9d1c2] bg-[#f4f0e6]/90 px-4 sm:px-7 backdrop-blur-xs">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              className="rounded-lg border border-[#cfc7b6] bg-[#faf7ef] p-2 text-[#4b3224] lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <form
              onSubmit={handleQuickSearch}
              className="flex items-center gap-2 rounded-lg border border-[#d2cabe] bg-[#e9e3d6] px-3 py-1.5 w-full max-w-md focus-within:bg-white focus-within:border-[#2d5a3c] transition"
            >
              <Search size={14} className="text-[#7c6d63] shrink-0" />
              <input
                type="text"
                value={quickJump}
                onChange={(e) => setQuickJump(e.target.value)}
                placeholder="Jump to orders, products, categories..."
                className="w-full bg-transparent text-xs text-[#261c17] placeholder:text-[#7c6d63] outline-none"
              />
              <span className="hidden sm:inline rounded border border-[#c8bfae] bg-[#f6f2e8] px-1.5 py-0.5 text-[10px] font-bold text-[#6e5e54]">
                ⌘K
              </span>
            </form>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-[#6d5d53]">
              <Clock size={13} className="text-[#8e7a6b]" />
              <span className="font-semibold text-[#261c17]">{todayFormatted}</span>
            </div>

            <Link
              to="/"
              target="_blank"
              className="btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <ExternalLink size={13} className="text-[#2d5a3c]" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            {/* Admin Profile Chip */}
            <div className="flex items-center gap-2.5 rounded-full border border-[#d4ccbd] bg-[#faf7ef] py-1 pl-1.5 pr-3 shadow-2xs">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2d5a3c] text-[11px] font-bold text-white">
                {adminInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-[#261c17]">
                  {adminProfile?.name || "Admin"}
                </p>
                <p className="text-[10px] text-[#7c6d63]">Store Manager</p>
              </div>
            </div>
          </div>
        </header>

        {/* Routed Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="mx-auto max-w-7xl">
            <Outlet key={pathname} />
          </div>
        </main>
      </div>
    </div>
  );
}
