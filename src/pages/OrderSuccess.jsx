import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Copy, Printer, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function OrderSuccess() {
  const { state } = useLocation();
  const order = state?.order;
  const customer = state?.customerDetails;
  const [copied, setCopied] = useState(false);

  function copyOrderNumber() {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <main className="container-vogue py-16 sm:py-24">
      <div className="card-vogue mx-auto max-w-2xl p-8 sm:p-12 text-center bg-white">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF7F2] text-[#C89B3C]">
          <CheckCircle2 size={38} />
        </div>

        <h1 className="mt-5 font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
          Thank You For Your Order
        </h1>
        <p className="mt-2 text-xs text-[#777] max-w-md mx-auto">
          Your order has been recorded in our dispatch system. We are preparing your pieces for swift delivery.
        </p>

        {order ? (
          <div className="mt-8 border border-[#EBE6DF] bg-[#FAF7F2] p-6 text-left space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBE6DF] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#888]">
                  Order Reference
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-[#1A1A1A]">
                  {order.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={copyOrderNumber}
                className="btn-outline-dark !py-1 !px-2.5 text-[11px] self-start sm:self-auto flex items-center gap-1"
              >
                <Copy size={12} />
                <span>{copied ? "Copied" : "Copy #"}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="text-[10px] text-[#888] uppercase font-bold">Total Amount</p>
                <p className="font-serif text-base font-bold text-[#1A1A1A] mt-0.5">
                  Rs. {Number(order.totalAmount).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-[#888] uppercase font-bold">Status</p>
                <span className="tag-badge bg-[#161616] text-white mt-1 inline-block">
                  {order.status || "Pending Fulfillment"}
                </span>
              </div>

              {customer?.customerName && (
                <div>
                  <p className="text-[10px] text-[#888] uppercase font-bold">Customer</p>
                  <p className="font-semibold text-[#1A1A1A] mt-0.5">{customer.customerName}</p>
                </div>
              )}

              {customer?.paymentMethod && (
                <div>
                  <p className="text-[10px] text-[#888] uppercase font-bold">Payment Method</p>
                  <p className="font-semibold text-[#1A1A1A] mt-0.5">{customer.paymentMethod}</p>
                </div>
              )}

              {customer?.address && (
                <div className="sm:col-span-2">
                  <p className="text-[10px] text-[#888] uppercase font-bold">Delivery Address</p>
                  <p className="text-[#666] mt-0.5 text-xs">{customer.address}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 text-xs text-[#666] bg-[#FAF7F2]">
            Order details were sent directly to the store server.
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-outline-dark !py-2.5 !px-5 text-xs flex items-center gap-2"
          >
            <Printer size={15} /> Print Receipt
          </button>

          <Link to="/products" className="btn-gold !py-2.5 !px-5 text-xs flex items-center gap-1.5">
            Continue Shopping <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}
