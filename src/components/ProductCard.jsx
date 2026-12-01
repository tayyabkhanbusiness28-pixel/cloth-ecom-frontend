import { Link, useNavigate } from "react-router-dom";
import { Star, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/useCart";

export default function ProductCard({ product, badge = "NEW" }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [justAdded, setJustAdded] = useState(false);

  function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock < 1) return;

    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  function handleBuyNow(e) {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock < 1) return;

    addToCart(product, 1);
    navigate("/checkout");
  }

  const isOutOfStock = product.stock <= 0;
  const originalPrice = Math.round(Number(product.price) * 1.35);

  return (
    <article className="card-vogue flex flex-col group overflow-hidden bg-white text-left">
      {/* Product Image Tile */}
      <Link
        to={`/products/${product._id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-[#F3EFEA]"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[#999]">
            Voguelane Collection
          </div>
        )}

        {/* Badge in top left corner (e.g. NEW, HOT, SALE) */}
        <div className="absolute left-2.5 top-2.5">
          {isOutOfStock ? (
            <span className="tag-badge bg-[#991B1B] text-white">Sold Out</span>
          ) : product.featured ? (
            <span className="tag-badge tag-hot">HOT</span>
          ) : (
            <span className="tag-badge tag-new">{badge}</span>
          )}
        </div>
      </Link>

      {/* Product Details Section */}
      <div className="p-3.5 sm:p-4 flex flex-1 flex-col justify-between">
        <div>
          {/* Title */}
          <Link to={`/products/${product._id}`} className="block">
            <h3 className="font-serif text-sm sm:text-base font-semibold text-[#1A1A1A] line-clamp-1 hover:text-[#C89B3C] transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Star ratings */}
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#C89B3C]">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={11} fill="#C89B3C" stroke="#C89B3C" />
              ))}
            </div>
            <span className="text-[11px] text-[#888] font-medium ml-1">(200)</span>
          </div>

          {/* Price */}
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#1A1A1A]">
              Rs. {Number(product.price).toLocaleString()}
            </span>
            <span className="text-[11px] text-[#999] line-through">
              Rs. {originalPrice.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Dual Action Buttons matching the user image */}
        <div className="mt-4 grid grid-cols-2 gap-2 pt-2 border-t border-[#F2ECE4]">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="btn-outline-dark !py-1.5 !px-2 text-[11px] font-semibold truncate justify-center"
          >
            {justAdded ? (
              <span className="flex items-center gap-1 text-[#C89B3C]">
                <Check size={12} /> Added
              </span>
            ) : (
              "Add to cart"
            )}
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="btn-gold-square !py-1.5 !px-2 text-[11px] font-bold truncate justify-center"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
