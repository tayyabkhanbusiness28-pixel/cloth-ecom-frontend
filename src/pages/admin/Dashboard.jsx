import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ArrowRight,
  Search,
  CheckSquare,
  Square,
  Package,
  Layers,
  Clock,
  Banknote,
} from "lucide-react";
import { api } from "../../services/api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [padFilter, setPadFilter] = useState("all"); // all | pending | delivered
  const [padSearch, setPadSearch] = useState("");

  useEffect(() => {
    let active = true;

    api.dashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load dashboard metrics");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="folio-paper py-24 text-center text-[#7c6d63]">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#2d5a3c] border-r-transparent" />
        <p className="mt-3 text-sm font-semibold">Loading store ledger...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="folio-paper bg-rose-50 p-6 text-[#9e2228] border-[#eabec1]">
        <p className="font-bold">Failed to load Dashboard</p>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  const stats = data?.statistics || {};
  const recentOrders = data?.recentOrders || [];

  const totalOrders = Number(stats.totalOrders || 0);
  const pendingOrders = Number(stats.pendingOrders || 0);
  const deliveredOrders = Number(stats.deliveredOrders || 0);
  const totalProducts = Number(stats.totalProducts || 0);
  const activeProducts = Number(stats.activeProducts || 0);
  const totalCategories = Number(stats.totalCategories || 0);
  const revenue = Number(stats.revenue || 0);

  const fulfillmentPct =
    totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0;

  const filteredOrders = recentOrders.filter((order) => {
    const matchesStatus =
      padFilter === "all" ||
      (padFilter === "pending" && order.status === "pending") ||
      (padFilter === "delivered" && order.status === "delivered");

    const q = padSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.orderNumber?.toLowerCase().includes(q) ||
      order.customerName?.toLowerCase().includes(q) ||
      order.phone?.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  const pendingList = recentOrders.filter((o) => o.status === "pending");
  const otherList = filteredOrders.filter((o) => o.status !== "pending");

  return (
    <div className="space-y-6">
      {/* Editorial Page Header + Segmented Pills + Forest Green CTA */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#231915]">
            Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#6f5f55]">
            <span className="font-semibold text-[#261c17]">{pendingOrders}</span> pending ·{" "}
            <span className="font-semibold text-[#261c17]">{deliveredOrders}</span> delivered ·{" "}
            <span className="font-semibold text-[#261c17]">{activeProducts}</span> active styles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Filter Tabs */}
          <div className="inline-flex items-center rounded-xl border border-[#d4ccbd] bg-[#e7e1d4] p-1">
            {[
              { id: "all", label: "All", count: recentOrders.length },
              { id: "pending", label: "Pending", count: pendingOrders },
              { id: "delivered", label: "Delivered", count: deliveredOrders },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPadFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  padFilter === tab.id
                    ? "bg-[#faf7ef] text-[#231915] shadow-2xs"
                    : "text-[#6f5f55] hover:text-[#231915]"
                }`}
              >
                <span>{tab.label}</span>
                <span className="rounded bg-[#e2dacb] px-1.5 py-0.2 text-[10px] text-[#4b3224]">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <Link to="/admin/products" className="btn-primary !text-xs">
            <Plus size={14} /> New Product
          </Link>
        </div>
      </div>

      {/* Main 2-Column Tactile Desk Grid: Left Yellow Legal Pad + Right Progress & Sticky Notes */}
      <div className="grid gap-6 lg:grid-cols-[1.65fr_340px] items-start">
        {/* LEFT: Yellow Legal Pad Ledger */}
        <section className="overflow-hidden rounded-2xl border border-[#cbb865] shadow-md">
          {/* Dark Leather Binding Header */}
          <div className="folio-pad-header flex items-center justify-between px-5 py-3 text-[#e8d9bd]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#b89758] shadow-inner" />
            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#dfd0b1]">
              VOGUELANE LEDGER · ORDER BOOK
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#b89758] shadow-inner" />
          </div>

          {/* Ruled Yellow Paper Body */}
          <div className="folio-legal-pad relative pl-10 sm:pl-14 pr-5 sm:pr-7 pb-8 pt-2">
            {/* Classic Vertical Double Margin Line */}
            <div className="pointer-events-none absolute inset-y-0 left-7 sm:left-10 w-1 border-x border-rose-400/45" />

            {/* Top Ruled Search / Quick Filter Input */}
            <div className="flex items-center gap-2.5 h-[44px] border-b border-transparent">
              <Search size={14} className="text-[#8a6f28] shrink-0" />
              <input
                type="text"
                value={padSearch}
                onChange={(e) => setPadSearch(e.target.value)}
                placeholder="Filter ledger by order #, customer name, or phone..."
                className="w-full bg-transparent text-sm italic text-[#3a2d13] placeholder:text-[#967b36] outline-none"
              />
            </div>

            {/* Section 1: Pending Orders (like Overdue on the pad) */}
            {(padFilter === "all" || padFilter === "pending") && (
              <div className="mt-1">
                <div className="flex items-center gap-2 h-[44px]">
                  <h2 className="font-serif text-xl font-bold italic text-[#8a2323]">
                    Pending Dispatch
                  </h2>
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[#a84646]/40 px-1.5 text-[11px] font-bold text-[#8a2323]">
                    {pendingList.length}
                  </span>
                </div>

                {pendingList.length === 0 ? (
                  <div className="flex items-center h-[44px] text-xs italic text-[#7a6427]">
                    No pending orders in recent feed — all caught up.
                  </div>
                ) : (
                  pendingList.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 min-h-[44px] py-1.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Square size={15} className="text-[#8a6f28] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-sm font-bold text-[#261c17]">
                            {order.customerName}
                          </span>
                          <span className="ml-2 font-mono text-xs text-[#6d5922]">
                            {order.orderNumber}
                          </span>
                          <span className="hidden sm:inline ml-2 text-xs text-[#806725]">
                            · {order.phone}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-extrabold text-[#261c17]">
                          Rs. {Number(order.totalAmount).toLocaleString()}
                        </span>
                        <span className="badge-pending rounded-md px-2 py-0.5 text-[10px] font-bold capitalize">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Section 2: Recent & Processed Orders */}
            <div className="mt-2">
              <div className="flex items-center justify-between h-[44px]">
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-xl font-bold italic text-[#2c2116]">
                    {padFilter === "delivered" ? "Delivered Orders" : "Recent Activity"}
                  </h2>
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[#7a6427]/40 px-1.5 text-[11px] font-bold text-[#524018]">
                    {padFilter === "pending" ? filteredOrders.length : otherList.length}
                  </span>
                </div>

                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2d5a3c] hover:underline"
                >
                  Full Ledger <ArrowRight size={12} />
                </Link>
              </div>

              {(padFilter === "pending" ? [] : otherList).length === 0 ? (
                <div className="flex items-center h-[44px] text-xs italic text-[#7a6427]">
                  {padFilter === "pending"
                    ? "Showing pending orders above."
                    : "No matching orders recorded yet."}
                </div>
              ) : (
                otherList.map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between gap-3 min-h-[44px] py-1.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckSquare
                        size={15}
                        className={
                          order.status === "delivered"
                            ? "text-[#2d5a3c] shrink-0"
                            : "text-[#8a6f28] shrink-0"
                        }
                      />
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-[#261c17]">
                          {order.customerName}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[#6d5922]">
                          {order.orderNumber}
                        </span>
                        <span className="hidden sm:inline ml-2 text-xs text-[#806725]">
                          · {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-extrabold text-[#261c17]">
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold capitalize ${
                          order.status === "delivered"
                            ? "badge-delivered"
                            : order.status === "cancelled"
                            ? "badge-cancelled"
                            : order.status === "shipped"
                            ? "badge-shipped"
                            : "badge-pending"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* RIGHT: Fulfillment Progress Ring + Taped Sticky Notes */}
        <aside className="space-y-6">
          {/* Card 1: Fulfillment Progress & 2x2 Mini Stats */}
          <div className="folio-paper p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7c6d63]">
                Store Progress
              </span>
              <span className="rounded-full bg-[#eae4d6] px-2.5 py-0.5 text-[10px] font-bold text-[#5a4a3f]">
                {pendingOrders} pending
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              {/* Circular Ring */}
              <div
                className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#2d5a3c ${fulfillmentPct * 3.6}deg, #e5dfd1 0deg)`,
                }}
              >
                <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full bg-[#faf7ef] shadow-inner">
                  <span className="text-lg font-extrabold text-[#231915]">
                    {fulfillmentPct}%
                  </span>
                  <span className="text-[9px] font-bold uppercase text-[#7c6d63]">
                    Fulfilled
                  </span>
                </div>
              </div>

              {/* 2x2 Mini Stat Tiles */}
              <div className="grid flex-1 grid-cols-2 gap-2">
                <div className="rounded-lg border border-[#e2dacb] bg-[#f3efe4] p-2">
                  <p className="text-[9px] font-bold uppercase text-[#7c6d63]">Orders</p>
                  <p className="text-base font-extrabold text-[#231915]">{totalOrders}</p>
                </div>
                <div className="rounded-lg border border-[#e2dacb] bg-[#f3efe4] p-2">
                  <p className="text-[9px] font-bold uppercase text-[#7c6d63]">Pending</p>
                  <p className="text-base font-extrabold text-[#9e2228]">{pendingOrders}</p>
                </div>
                <div className="rounded-lg border border-[#e2dacb] bg-[#f3efe4] p-2">
                  <p className="text-[9px] font-bold uppercase text-[#7c6d63]">Products</p>
                  <p className="text-base font-extrabold text-[#231915]">{activeProducts}</p>
                </div>
                <div className="rounded-lg border border-[#e2dacb] bg-[#f3efe4] p-2">
                  <p className="text-[9px] font-bold uppercase text-[#7c6d63]">Cats</p>
                  <p className="text-base font-extrabold text-[#231915]">{totalCategories}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Blue Sticky Note with Masking Tape ("Revenue & Dispatch") */}
          <div className="relative pt-2">
            <div className="folio-tape pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 h-4 w-16 rounded-xs -rotate-1" />
            <div className="folio-sticky-blue rounded-xl p-5 -rotate-1 transition hover:rotate-0">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold italic text-[#1e354d]">
                  Revenue & Queue
                </h3>
                <Banknote size={16} className="text-[#2c527a]" />
              </div>
              <ol className="mt-3 space-y-2 text-xs text-[#233b54]">
                <li className="flex justify-between border-b border-[#b9cfe4]/60 pb-1.5">
                  <span className="font-semibold">1. Paid Revenue</span>
                  <span className="font-extrabold">Rs. {revenue.toLocaleString()}</span>
                </li>
                <li className="flex justify-between border-b border-[#b9cfe4]/60 pb-1.5">
                  <span className="font-semibold">2. Awaiting Dispatch</span>
                  <span className="font-extrabold">{pendingOrders} orders</span>
                </li>
                <li className="flex justify-between">
                  <span className="font-semibold">3. Delivered Total</span>
                  <span className="font-extrabold">{deliveredOrders} orders</span>
                </li>
              </ol>
              <Link
                to="/admin/orders"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#1e3a5f] hover:underline"
              >
                Open Order Queue <ArrowRight size={11} />
              </Link>
            </div>
          </div>

          {/* Card 3: Pink Sticky Note with Masking Tape ("Catalog Quick Links") */}
          <div className="relative pt-2">
            <div className="folio-tape pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 h-4 w-16 rounded-xs rotate-2" />
            <div className="folio-sticky-pink rounded-xl p-5 rotate-1 transition hover:rotate-0">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold italic text-[#4d1e28]">
                  Catalog Notes
                </h3>
                <Package size={16} className="text-[#7a2c3d]" />
              </div>
              <ol className="mt-3 space-y-2 text-xs text-[#4a222b]">
                <li className="flex justify-between border-b border-[#e4bbc1]/70 pb-1.5">
                  <span className="font-semibold">1. Active Pieces</span>
                  <span className="font-extrabold">{activeProducts} live</span>
                </li>
                <li className="flex justify-between border-b border-[#e4bbc1]/70 pb-1.5">
                  <span className="font-semibold">2. Total Catalog</span>
                  <span className="font-extrabold">{totalProducts} items</span>
                </li>
                <li className="flex justify-between">
                  <span className="font-semibold">3. Collections</span>
                  <span className="font-extrabold">{totalCategories} categories</span>
                </li>
              </ol>
              <div className="mt-3 flex items-center gap-4">
                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#611f2e] hover:underline"
                >
                  Products <ArrowRight size={11} />
                </Link>
                <Link
                  to="/admin/categories"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#611f2e] hover:underline"
                >
                  Categories <Layers size={11} />
                </Link>
              </div>
            </div>
          </div>

          {/* Compact Store Status Card */}
          <div className="folio-paper p-4 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-[#5a4a3f]">
              <Clock size={14} className="text-[#2d5a3c]" />
              Manage Full Inventory
            </span>
            <Link to="/admin/products" className="font-bold text-[#2d5a3c] hover:underline">
              Open →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
