import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, AlertCircle } from "lucide-react";
import { useCart } from "../context/useCart";

export default function Cart() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalPrice,
    syncCartWithServer,
    cartNotice,
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (syncCartWithServer) {
      syncCartWithServer();
    }
  }, [syncCartWithServer]);

  if (!cart.length) {
    return (
      <main className="container-vogue py-24 text-center">
        <div className="card-vogue mx-auto max-w-md p-10 bg-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF7F2] text-[#C89B3C]">
            <ShoppingBag size={30} />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold text-[#1A1A1A]">Your Bag is Empty</h1>
          <p className="mt-2 text-xs text-[#777]">
            You have not selected any styles yet. Explore our latest fashion collections.
          </p>
          <Link to="/products" className="btn-gold mt-6 w-full text-xs">
            Discover Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container-vogue py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE6DF] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
            <span className="w-8 h-px bg-[#C89B3C]" />
            <span>Review Selection</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#1A1A1A]">Shopping Bag</h1>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 self-start sm:self-auto"
        >
          Clear entire bag
        </button>
      </div>

      {cartNotice && (
        <div className="mt-4 flex items-center gap-2 rounded-sm bg-amber-50 p-3.5 text-xs text-amber-800 border border-amber-200">
          <AlertCircle size={15} className="shrink-0 text-amber-600" />
          <span>{cartNotice}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Cart items list */}
        <div className="space-y-4">
          {cart.map((item) => (
            <div
              key={item._id}
              className="card-vogue flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link
                  to={`/products/${item._id}`}
                  className="h-20 w-16 shrink-0 overflow-hidden bg-[#F3EFEA]"
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-[#888]">
                      Vogue
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <Link
                    to={`/products/${item._id}`}
                    className="font-serif text-sm font-semibold text-[#1A1A1A] hover:text-[#C89B3C] line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#777]">
                    Price: Rs. {Number(item.price).toLocaleString()}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#1A1A1A]">
                    Subtotal: Rs. {(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F2ECE4]">
                <div className="flex items-center border border-[#D8D2C7] bg-white rounded-sm">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-2 text-[#666] hover:bg-[#FAF7F2] disabled:opacity-40"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="min-w-8 text-center text-xs font-bold text-[#1A1A1A]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= Math.min(item.stock, 100)}
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-2 text-[#666] hover:bg-[#FAF7F2] disabled:opacity-40"
                  >
                    <Plus size={13} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item._id)}
                  className="p-2 text-[#999] hover:text-rose-600 transition"
                  title="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Summary */}
        <aside className="space-y-4">
          <div className="card-vogue p-6">
            <h2 className="font-serif text-base font-bold text-[#1A1A1A] border-b border-[#F2ECE4] pb-3">
              Order Summary
            </h2>

            <div className="mt-4 space-y-2.5 text-xs text-[#666]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A1A]">
                  Rs. {totalPrice.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">
                  {totalPrice >= 3000 ? "Free Courier" : "Calculated at checkout"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment</span>
                <span className="font-semibold text-[#1A1A1A]">Cash on Delivery</span>
              </div>
            </div>

            <div className="my-4 border-t border-[#F2ECE4]" />

            <div className="flex justify-between text-sm font-bold text-[#1A1A1A]">
              <span>Estimated Total</span>
              <span className="font-serif text-lg text-[#C89B3C]">
                Rs. {totalPrice.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="btn-gold mt-6 w-full !py-3 text-xs uppercase tracking-wider font-bold"
            >
              Continue to Checkout <ArrowRight size={15} />
            </button>

            <Link
              to="/products"
              className="mt-4 block text-center text-xs font-semibold text-[#777] hover:text-[#C89B3C] transition"
            >
              ← Back to Collection
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
