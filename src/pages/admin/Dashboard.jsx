import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Layers,
  ShoppingBag,
  Clock,
  CheckCircle,
  Banknote,
  ArrowRight,
  Plus,
  AlertTriangle,
} from "lucide-react";
import { api } from "../../services/api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      <div className="py-24 text-center text-slate-400">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
        <p className="mt-3 text-sm font-medium">Aggregating store metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-rose-50 p-6 text-rose-700 border border-rose-200">
        <p className="font-bold">Failed to load Dashboard</p>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  const stats = data?.statistics || {};
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Store Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time analytics and store performance overview.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin/products" className="btn-primary !h-10 text-xs">
            <Plus size={16} /> Add Product
          </Link>
          <Link to="/admin/categories" className="btn-secondary !h-10 text-xs">
            <Plus size={16} /> Add Category
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Total Paid Revenue */}
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Paid Revenue
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Banknote size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black text-slate-900">
              Rs. {Number(stats.revenue || 0).toLocaleString()}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Total verified collected payments</p>
          </div>
        </div>

        {/* Orders Placed */}
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Orders
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black text-slate-900">
              {Number(stats.totalOrders || 0).toLocaleString()}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="text-amber-600 font-semibold">{stats.pendingOrders || 0} pending</span>
              <span>•</span>
              <span className="text-emerald-600 font-semibold">{stats.deliveredOrders || 0} delivered</span>
            </div>
          </div>
        </div>

        {/* Pending Orders Alert */}
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Orders Pending
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black text-amber-600">
              {Number(stats.pendingOrders || 0).toLocaleString()}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Awaiting confirmation or dispatch</p>
          </div>
        </div>

        {/* Inventory: Total & Active Products */}
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Products Catalog
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Package size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-black text-slate-900">
              {Number(stats.totalProducts || 0).toLocaleString()}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              <span className="font-semibold text-emerald-600">{stats.activeProducts || 0} active</span> in store
            </p>
          </div>
        </div>
      </div>

      {/* Pending orders alert banner if any */}
      {(stats.pendingOrders || 0) > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-600 shrink-0" size={22} />
            <div>
              <p className="text-sm font-bold text-amber-900">
                You have {stats.pendingOrders} pending customer orders waiting for review!
              </p>
              <p className="text-xs text-amber-700">
                Review shipping addresses and confirm fulfillment.
              </p>
            </div>
          </div>
          <Link to="/admin/orders?status=pending" className="btn-primary !h-9 !px-4 text-xs whitespace-nowrap">
            Process Orders →
          </Link>
        </div>
      )}

      {/* Recent Orders Table */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Customer Orders</h2>
            <p className="text-xs text-slate-500">Latest orders submitted across Pakistan</p>
          </div>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Manage all orders</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4 sm:px-6">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/50 transition">
                  <td className="p-4 sm:px-6 font-mono font-bold text-slate-900 text-xs">
                    {order.orderNumber}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500">{order.phone}</p>
                  </td>
                  <td className="p-4 font-bold text-slate-900">
                    Rs. {Number(order.totalAmount).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                        order.paymentStatus === "paid"
                          ? "badge-paid"
                          : order.paymentStatus === "failed"
                          ? "badge-failed"
                          : "badge-pending"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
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
                  </td>
                  <td className="p-4 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-400">
                    No orders have been placed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}