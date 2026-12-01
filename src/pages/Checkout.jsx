import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Truck,
  Building2,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { api } from "../services/api";
import { useCart } from "../context/useCart";

const initialForm = {
  customerName: "",
  phone: "",
  email: "",
  street: "",
  city: "",
  state: "Punjab",
  postalCode: "",
  country: "Pakistan",
  paymentMethod: "COD",
};

const pakistanProvinces = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Azad Jammu & Kashmir",
  "Gilgit-Baltistan",
];

export default function Checkout() {
  const { cart, totalPrice, clearCart, syncCartWithServer, cartNotice } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (syncCartWithServer) {
      syncCartWithServer();
    }
  }, [syncCartWithServer]);

  function updateField(e) {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value }));
  }

  async function handleOrderSubmit(e) {
    e.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your cart is empty. Add items before checking out.");
      return;
    }

    if (!form.customerName.trim() || !form.phone.trim() || !form.street.trim() || !form.city.trim()) {
      setError("Please fill in all required delivery details (Name, Phone, Street Address, City).");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customerName: form.customerName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country || "Pakistan",
        },
        paymentMethod: form.paymentMethod,
        items: cart.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
      };

      const result = await api.createOrder(payload);

      clearCart();

      navigate("/order-success", {
        replace: true,
        state: {
          order: result.order,
          customerDetails: {
            customerName: form.customerName,
            phone: form.phone,
            email: form.email,
            address: `${form.street}, ${form.city}, ${form.state}`,
            paymentMethod: form.paymentMethod,
          },
        },
      });
    } catch (err) {
      setError(err.message || "Failed to process order. Please try again.");
      if (syncCartWithServer) {
        await syncCartWithServer();
      }
    } finally {
      setLoading(false);
    }
  }

  if (!cart.length) {
    return (
      <main className="container-vogue py-20 text-center">
        <div className="card-vogue mx-auto max-w-md p-10">
          <h2 className="font-serif text-2xl font-bold text-[#1A1A1A]">Your Bag is Empty</h2>
          <p className="mt-2 text-xs text-[#777]">
            Please add items to your shopping bag to continue to checkout.
          </p>
          <Link to="/products" className="btn-gold mt-6 text-xs">
            Discover Styles
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container-vogue py-10 sm:py-14">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C89B3C] hover:underline mb-6"
      >
        <ArrowLeft size={14} /> Back to Shopping Bag
      </Link>

      <div className="border-b border-[#EBE6DF] pb-5">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
          Guest Checkout
        </h1>
        <p className="mt-1 text-xs text-[#777]">
          No password needed. Provide delivery destination to place your order with Cash on Delivery.
        </p>
      </div>

      {cartNotice && (
        <div className="mt-4 rounded-sm bg-amber-50 p-3.5 text-xs text-amber-800 border border-amber-200">
          {cartNotice}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Form */}
        <form onSubmit={handleOrderSubmit} className="space-y-6">
          {error && (
            <div className="rounded-sm bg-rose-50 p-4 text-xs text-rose-700 border border-rose-200 space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Error Processing Order</p>
                  <p>{error}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 pl-6">
                <button
                  type="button"
                  onClick={() => {
                    if (syncCartWithServer) syncCartWithServer();
                    setError("");
                  }}
                  className="btn-outline-dark !py-1 !px-2.5 text-[11px]"
                >
                  Refresh Bag Inventory
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    navigate("/products");
                  }}
                  className="text-[11px] font-semibold text-rose-600 underline hover:text-rose-800"
                >
                  Clear Bag & Re-select Items
                </button>
              </div>
            </div>
          )}

          {/* Contact Details */}
          <div className="card-vogue p-6 space-y-4">
            <h2 className="font-serif text-base font-bold text-[#1A1A1A] border-b border-[#F2ECE4] pb-3">
              1. Customer Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  name="customerName"
                  required
                  placeholder="e.g. Ayesha Khan"
                  value={form.customerName}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>

              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Phone (for courier) <span className="text-rose-500">*</span>
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="0300-1234567"
                  value={form.phone}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Email Address <span className="text-[#999] font-normal">(optional)</span>
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder="yourname@domain.com"
                  value={form.email}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="card-vogue p-6 space-y-4">
            <h2 className="font-serif text-base font-bold text-[#1A1A1A] border-b border-[#F2ECE4] pb-3">
              2. Shipping Address
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Street Address & House # <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  name="street"
                  required
                  placeholder="Apartment, suite, street, area"
                  value={form.street}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>

              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  City <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  name="city"
                  required
                  placeholder="e.g. Lahore, Karachi"
                  value={form.city}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>

              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Province
                </span>
                <select
                  name="state"
                  value={form.state}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                >
                  {pakistanProvinces.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Postal Code
                </span>
                <input
                  type="text"
                  name="postalCode"
                  placeholder="54000"
                  value={form.postalCode}
                  onChange={updateField}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </label>

              <label className="sm:col-span-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1">
                  Country
                </span>
                <input
                  type="text"
                  name="country"
                  disabled
                  value="Pakistan"
                  className="input-vogue text-xs !min-h-[2.4rem] bg-[#FAF7F2] text-[#888]"
                />
              </label>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-vogue p-6 space-y-4">
            <h2 className="font-serif text-base font-bold text-[#1A1A1A] border-b border-[#F2ECE4] pb-3">
              3. Payment Selection
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer flex-col p-4 border rounded-sm transition ${
                  form.paymentMethod === "COD"
                    ? "border-[#C89B3C] bg-[#FAF7F2]"
                    : "border-[#EBE6DF] bg-white hover:border-[#D8D2C7]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={form.paymentMethod === "COD"}
                      onChange={updateField}
                      className="text-[#C89B3C] focus:ring-[#C89B3C]"
                    />
                    <span className="text-xs font-bold text-[#1A1A1A]">Cash on Delivery</span>
                  </div>
                  <Truck size={17} className="text-[#C89B3C]" />
                </div>
                <p className="mt-2 text-[11px] text-[#777]">
                  Pay cash upon courier arrival at your doorstep.
                </p>
              </label>

              <label
                className={`flex cursor-pointer flex-col p-4 border rounded-sm transition ${
                  form.paymentMethod === "Bank Transfer"
                    ? "border-[#C89B3C] bg-[#FAF7F2]"
                    : "border-[#EBE6DF] bg-white hover:border-[#D8D2C7]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Bank Transfer"
                      checked={form.paymentMethod === "Bank Transfer"}
                      onChange={updateField}
                      className="text-[#C89B3C] focus:ring-[#C89B3C]"
                    />
                    <span className="text-xs font-bold text-[#1A1A1A]">Bank Transfer</span>
                  </div>
                  <Building2 size={17} className="text-emerald-700" />
                </div>
                <p className="mt-2 text-[11px] text-[#777]">
                  Direct online bank transfer or Raast payment.
                </p>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full !h-12 text-xs uppercase tracking-wider font-bold"
          >
            {loading ? "Placing Order..." : `Confirm Order (Rs. ${totalPrice.toLocaleString()})`}
          </button>
        </form>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="card-vogue p-6">
            <h2 className="font-serif text-base font-bold text-[#1A1A1A] border-b border-[#F2ECE4] pb-3">
              Selected Pieces ({cart.length})
            </h2>

            <div className="mt-4 max-h-72 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item._id} className="flex items-center gap-3 text-xs">
                  <div className="h-12 w-10 shrink-0 overflow-hidden bg-[#F3EFEA]">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[9px] text-[#888]">
                        Vogue
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif font-semibold text-[#1A1A1A] line-clamp-1">{item.name}</p>
                    <p className="text-[11px] text-[#888]">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-[#1A1A1A] text-xs shrink-0">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-4 border-t border-[#F2ECE4]" />

            <div className="space-y-2 text-xs text-[#666]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A1A]">
                  Rs. {totalPrice.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">Free Courier</span>
              </div>
              <div className="flex justify-between">
                <span>Payment</span>
                <span className="font-semibold text-[#1A1A1A]">{form.paymentMethod}</span>
              </div>
            </div>

            <div className="my-4 border-t border-[#F2ECE4]" />

            <div className="flex justify-between text-sm font-bold text-[#1A1A1A]">
              <span>Grand Total</span>
              <span className="font-serif text-lg text-[#C89B3C]">
                Rs. {totalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
