import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, Heart, User, Search, Menu, X, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/useCart";
import { getToken } from "../services/api";

export default function Navbar() {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const isAdmin = Boolean(getToken());

  const navLinks = [
    { to: "/", label: "Home", isPill: true },
    { to: "/products?category=women", label: "Woman" },
    { to: "/products?category=men", label: "Men" },
    { to: "/products?category=kids", label: "Kids" },
    { to: "/products?category=accessories", label: "Accessories" },
    { to: "/products", label: "Collection" },
    { to: "/products?featured=true", label: "Sale" },
  ];

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white">
      {/* 1. Top Announcement Bar */}
      <div className="bg-[#161616] text-[#A8A29E] text-[11px] font-medium tracking-wide py-2 px-4 border-b border-[#262626]">
        <div className="container-vogue flex flex-wrap items-center justify-center sm:justify-between gap-y-1 text-center">
          <span className="hidden sm:inline">Free Shipping on orders over Rs. 3,000</span>
          <span className="px-3 border-x border-[#333333]">30-Day Easy Returns</span>
          <span>Summer Sale — Up to 50% Off</span>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="border-b border-[#EBE6DF]">
        <div className="container-vogue flex h-20 items-center justify-between gap-6">
          {/* Brand Logo */}
          <Link
            to="/"
            className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-[#161616] hover:opacity-95"
          >
            Voguelane
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => {
                  if (link.isPill && isActive) {
                    return "bg-[#C89B3C] text-white px-4 py-1.5 rounded-sm text-xs font-semibold tracking-wide shadow-xs";
                  }
                  return `text-xs font-semibold tracking-wide transition-colors ${
                    isActive ? "text-[#C89B3C]" : "text-[#4A4742] hover:text-[#C89B3C]"
                  }`;
                }}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-4 sm:gap-5 text-[#2C2A26]">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1 hover:text-[#C89B3C] transition"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            {/* Wishlist Link */}
            <Link
              to="/products?featured=true"
              className="p-1 hover:text-[#C89B3C] transition hidden sm:block"
              aria-label="Wishlist"
              title="Featured & Wishlist"
            >
              <Heart size={19} />
            </Link>

            {/* Shopping Cart */}
            <Link
              to="/cart"
              className="relative p-1 hover:text-[#C89B3C] transition flex items-center"
              aria-label="Shopping Cart"
            >
              <ShoppingBag size={19} />
              {totalItems > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C89B3C] px-1 text-[10px] font-bold text-white shadow-xs">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Account / Admin Portal */}
            <Link
              to={isAdmin ? "/admin/dashboard" : "/admin/login"}
              className="p-1 hover:text-[#C89B3C] transition flex items-center gap-1"
              title={isAdmin ? "Admin Dashboard" : "Admin Sign In"}
            >
              {isAdmin ? <ShieldCheck size={19} className="text-[#C89B3C]" /> : <User size={19} />}
            </Link>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 lg:hidden hover:text-[#C89B3C]"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Search Dropdown Bar */}
      {searchOpen && (
        <div className="border-b border-[#EBE6DF] bg-[#FAF7F2] py-4 px-4 shadow-inner">
          <div className="container-vogue">
            <form onSubmit={handleSearch} className="relative max-w-xl mx-auto flex items-center">
              <input
                type="text"
                placeholder="Search collection: chiffon dress, blazers, accessories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="input-vogue !h-11 pr-24 pl-4 text-sm"
              />
              <button
                type="submit"
                className="absolute right-1 btn-gold-square !h-9 !px-4"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Mobile Drawer */}
      {menuOpen && (
        <div className="border-b border-[#EBE6DF] bg-white p-5 lg:hidden shadow-lg animate-in slide-in-from-top-2">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-semibold text-[#333] hover:text-[#C89B3C] py-1 border-b border-[#F3EFEA]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between text-sm font-semibold text-[#333] hover:text-[#C89B3C] py-1 border-b border-[#F3EFEA]"
            >
              <span>Shopping Cart</span>
              <span className="rounded-full bg-[#C89B3C] px-2 py-0.5 text-xs text-white">
                {totalItems}
              </span>
            </Link>
            <Link
              to={isAdmin ? "/admin/dashboard" : "/admin/login"}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-semibold text-[#C89B3C] py-1"
            >
              {isAdmin ? "Store Admin Dashboard" : "Admin Sign In"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
