import { Link } from "react-router-dom";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-[#A8A29E] text-xs pt-16 pb-8 border-t border-[#262626]">
      <div className="container-vogue grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        {/* Brand column */}
        <div className="lg:col-span-2 space-y-4">
          <Link
            to="/"
            className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-white inline-block"
          >
            Voguelane
          </Link>
          <p className="max-w-sm text-xs leading-relaxed text-[#8E8880]">
            Refined high fashion designed to bring confidence, timeless elegance, and modern
            sophistication to every season. Delivering across all major cities in Pakistan.
          </p>
          <div className="flex items-center gap-3 pt-2">
            {["Facebook", "Instagram", "Pinterest", "Twitter"].map((network) => (
              <span
                key={network}
                className="h-8 w-8 rounded-full border border-[#333333] flex items-center justify-center text-[10px] text-white hover:border-[#C89B3C] hover:text-[#C89B3C] transition cursor-pointer"
              >
                {network.charAt(0)}
              </span>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
            Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-[#8E8880]">
            <li>
              <Link to="/products?category=women" className="hover:text-white transition">
                Women's Fashion
              </Link>
            </li>
            <li>
              <Link to="/products?category=men" className="hover:text-white transition">
                Men's Tailoring
              </Link>
            </li>
            <li>
              <Link to="/products?category=kids" className="hover:text-white transition">
                Kids & Infants
              </Link>
            </li>
            <li>
              <Link to="/products?category=accessories" className="hover:text-white transition">
                Luxury Accessories
              </Link>
            </li>
            <li>
              <Link to="/products?featured=true" className="hover:text-white transition">
                Summer Sale
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
            Customer Care
          </h4>
          <ul className="space-y-2.5 text-xs text-[#8E8880]">
            <li>
              <Link to="/cart" className="hover:text-white transition">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-white transition">
                Guest Checkout
              </Link>
            </li>
            <li className="hover:text-white transition cursor-pointer">
              30-Day Easy Returns
            </li>
            <li className="hover:text-white transition cursor-pointer">
              Track Your Courier Order
            </li>
            <li className="hover:text-white transition cursor-pointer">
              Shipping & Cash on Delivery
            </li>
          </ul>
        </div>

        {/* Admin & Security */}
        <div>
          <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-white mb-4">
            Store Portal
          </h4>
          <p className="text-xs text-[#8E8880] leading-relaxed mb-4">
            Store administrators can manage inventory, add collections, and update order statuses.
          </p>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-2 rounded-sm bg-[#222222] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#333333] transition border border-[#333333]"
          >
            <ShieldCheck size={14} className="text-[#C89B3C]" />
            <span>Admin Login / Setup</span>
          </Link>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="container-vogue mt-14 pt-6 border-t border-[#222222] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#666666]">
        <p>© 2026 Voguelane. All Rights Reserved.</p>
        <div className="flex items-center gap-4">
          <span className="text-[#888888]">Cash on Delivery</span>
          <span>•</span>
          <span className="text-[#888888]">Direct Bank Transfer</span>
          <span>•</span>
          <span className="text-[#888888]">Raast Verified</span>
        </div>
      </div>
    </footer>
  );
}
