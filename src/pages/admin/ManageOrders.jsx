import { useEffect, useState } from "react";
import {
  Eye,
  X,
  Search,
  SlidersHorizontal,
  Clock,
  CheckCircle2,
  Truck,
  RotateCcw,
  AlertCircle,
  Copy,
  Printer,
  ShieldAlert,
} from "lucide-react";
import { api } from "../../services/api";

const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const paymentStatuses = ["pending", "paid", "failed", "refunded"];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadOrders() {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("limit", "20");
    params.set("page", String(page));
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter) params.set("status", statusFilter);

    try {
      const data = await api.orders(`?${params.toString()}`);
      setOrders(data.orders || []);
      setPagination({
        page: data.pagination?.page || 1,
        pages: data.pagination?.pages || 1,
        total: data.total || 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  // Load orders on filter or page change with debounce for search
  useEffect(() => {
    const timer = setTimeout(loadOrders, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter, page]);

  async function handleStatusChange(id, nextStatus) {
    setError("");
    setSuccess("");

    if (nextStatus === "cancelled") {
      const confirmed = window.confirm(
        "Warning: Cancelling this order will automatically restore all item quantities back into product stock inventory in the database. Proceed?"
      );
      if (!confirmed) return;
    }

    try {
      const res = await api.updateOrderStatus(id, nextStatus);
      setSuccess(res.message || "Order status updated.");
      await loadOrders();

      if (selectedOrder?._id === id) {
        const detail = await api.order(id);
        setSelectedOrder(detail.order);
      }
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    }
  }

  async function handlePaymentChange(id, nextPaymentStatus) {
    setError("");
    setSuccess("");

    try {
      const res = await api.updatePaymentStatus(id, nextPaymentStatus);
      setSuccess(res.message || "Payment status updated.");
      await loadOrders();

      if (selectedOrder?._id === id) {
        const detail = await api.order(id);
        setSelectedOrder(detail.order);
      }
    } catch (err) {
      setError(err.message || "Failed to update payment status.");
    }
  }

  async function openOrderDetail(id) {
    try {
      const data = await api.order(id);
      setSelectedOrder(data.order);
    } catch (err) {
      setError(err.message || "Failed to load order details.");
    }
  }

  function copyOrderNumber(orderNum) {
    navigator.clipboard.writeText(orderNum);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Order Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Fulfill guest orders, update delivery status, and verify COD / Bank payments.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-xs sm:text-sm text-rose-700 border border-rose-200 flex items-start gap-2.5">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Notice</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-700 border border-emerald-200 flex items-start gap-2.5">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Updated</p>
            <p>{success}</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Order #, Customer Name, or Phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input pl-10 text-sm"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="input pl-10 text-sm"
            >
              <option value="">All Statuses</option>
              {orderStatuses.map((st) => (
                <option key={st} value={st}>
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick status pill tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setStatusFilter("");
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              statusFilter === ""
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          {orderStatuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                statusFilter === st
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
            <p className="mt-2 text-sm">Querying orders database...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4 sm:px-6">Order ID</th>
                  <th className="p-4">Customer & City</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Fulfillment Status</th>
                  <th className="p-4 text-right sm:pr-6">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 sm:px-6">
                      <p className="font-mono font-bold text-slate-900 text-xs">
                        {ord.orderNumber}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-slate-900">{ord.customerName}</p>
                      <p className="text-xs text-slate-500">
                        {ord.phone} • {ord.address?.city || "Pakistan"}
                      </p>
                    </td>

                    <td className="p-4 font-black text-slate-900">
                      Rs. {Number(ord.totalAmount).toLocaleString()}
                      <span className="block text-[11px] font-normal text-slate-400">
                        {ord.paymentMethod}
                      </span>
                    </td>

                    {/* Payment Status Dropdown */}
                    <td className="p-4">
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) => handlePaymentChange(ord._id, e.target.value)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold border border-slate-200 capitalize focus:outline-none ${
                          ord.paymentStatus === "paid"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : ord.paymentStatus === "failed"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {paymentStatuses.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Order Status Dropdown */}
                    <td className="p-4">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold border border-slate-200 capitalize focus:outline-none ${
                          ord.status === "delivered"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : ord.status === "cancelled"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : ord.status === "shipped"
                            ? "bg-blue-50 text-blue-800 border-blue-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {orderStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-4 text-right sm:pr-6">
                      <button
                        type="button"
                        onClick={() => openOrderDetail(ord._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <Eye size={14} className="text-blue-600" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}

                {orders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-12 text-center text-slate-400">
                      No matching orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination controls */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-4">
            <span className="text-xs text-slate-500 font-medium">
              Page {pagination.page} of {pagination.pages} ({pagination.total} total orders)
            </span>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary !h-9 !px-3 text-xs"
              >
                Previous
              </button>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                className="btn-secondary !h-9 !px-3 text-xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Rich Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Customer Order Review
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <h2 className="text-xl font-black text-slate-900 font-mono">
                    {selectedOrder.orderNumber}
                  </h2>
                  <button
                    type="button"
                    onClick={() => copyOrderNumber(selectedOrder.orderNumber)}
                    className="text-slate-400 hover:text-slate-700"
                    title="Copy Order Number"
                  >
                    <Copy size={16} />
                  </button>
                  {copied && <span className="text-xs font-bold text-emerald-600">Copied!</span>}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Customer & Address cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Customer Profile
                </span>
                <p className="font-bold text-slate-900">{selectedOrder.customerName}</p>
                <p className="text-xs text-slate-600">Phone: {selectedOrder.phone}</p>
                {selectedOrder.email && (
                  <p className="text-xs text-slate-600">Email: {selectedOrder.email}</p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Delivery Destination
                </span>
                <p className="text-xs text-slate-800 font-medium">
                  {selectedOrder.address?.street}
                </p>
                <p className="text-xs text-slate-600">
                  {[
                    selectedOrder.address?.city,
                    selectedOrder.address?.state,
                    selectedOrder.address?.postalCode,
                    selectedOrder.address?.country || "Pakistan",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>

            {/* Itemized Products */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Purchased Items ({selectedOrder.items?.length || 0})
              </h3>
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div
                    key={item.product?._id || idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-slate-200">
                        {item.image || item.product?.image ? (
                          <img
                            src={item.image || item.product?.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                            img
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 line-clamp-1">
                          {item.name || item.product?.name || "Product"}
                        </p>
                        <p className="text-slate-500">
                          Rs. {Number(item.price).toLocaleString()} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-black text-slate-900 shrink-0">
                      Rs. {(Number(item.price) * Number(item.quantity)).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total and Payment Mode */}
            <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Payment Mode</p>
                <p className="text-sm font-bold text-slate-800">{selectedOrder.paymentMethod}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total Payable</p>
                <p className="text-xl font-black text-blue-600">
                  Rs. {Number(selectedOrder.totalAmount).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Status Modification Controls */}
            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Update Order Status
                  </label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                    className="input text-sm capitalize"
                  >
                    {orderStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Update Payment Status
                  </label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) => handlePaymentChange(selectedOrder._id, e.target.value)}
                    className="input text-sm capitalize"
                  >
                    {paymentStatuses.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedOrder.status === "cancelled" && (
                <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>
                    This order is marked as Cancelled. The backend automatically restored its items
                    back into warehouse product stock.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary !h-10 text-xs flex items-center gap-1.5"
              >
                <Printer size={15} /> Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="btn-primary !h-10 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}