import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Star,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  CreditCard,
  Check,
  ArrowLeft,
} from "lucide-react";
import { api } from "../services/api";
import { useCart } from "../context/useCart";
import ProductCard from "../components/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setQuantity(1);

    api.product(id)
      .then((data) => {
        if (!active) return;
        const currentProd = data.product;
        setProduct(currentProd);

        if (currentProd?.category?._id) {
          api.products(`?category=${currentProd.category._id}&limit=5`)
            .then((relData) => {
              if (active) {
                const filtered = (relData.products || []).filter((p) => p._id !== id).slice(0, 4);
                setRelatedProducts(filtered);
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Product not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  function handleAddToCart() {
    if (!product || product.stock < 1) return;
    addToCart(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  function handleBuyNow() {
    if (!product || product.stock < 1) return;
    addToCart(product, quantity);
    navigate("/checkout");
  }

  if (loading) {
    return (
      <div className="container-vogue py-24 text-center text-[#999]">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-solid border-[#C89B3C] border-r-transparent" />
        <p className="mt-3 text-xs">Presenting piece...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-vogue py-20 text-center">
        <div className="card-vogue mx-auto max-w-md p-8">
          <h2 className="font-serif text-xl font-bold text-[#1A1A1A]">Style Unavailable</h2>
          <p className="mt-2 text-xs text-[#777]">{error || "Product not found"}</p>
          <Link to="/products" className="btn-gold mt-6">
            Return to Collection
          </Link>
        </div>
      </div>
    );
  }

  const maxPurchase = Math.min(product.stock, 100);
  const isOutOfStock = product.stock <= 0;
  const originalPrice = Math.round(Number(product.price) * 1.35);

  return (
    <main className="container-vogue py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#888] mb-8">
        <Link to="/" className="hover:text-[#C89B3C] transition">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#C89B3C] transition">
          Collection
        </Link>
        <span>/</span>
        <span className="text-[#1A1A1A] font-semibold truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid gap-12 lg:grid-cols-2">
        {/* Left: Photo */}
        <div className="card-vogue overflow-hidden bg-white p-2 sm:p-3">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#F3EFEA]">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover object-top"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80";
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[#888]">
                Voguelane Collection
              </div>
            )}
          </div>
        </div>

        {/* Right: Info & Purchase */}
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
            <span className="w-6 h-px bg-[#C89B3C]" />
            <span>{product.category?.name || "Voguelane Fashion"}</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A] leading-tight">
            {product.name}
          </h1>

          {/* Ratings */}
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#C89B3C]">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={13} fill="#C89B3C" stroke="#C89B3C" />
              ))}
            </div>
            <span className="text-[#888] font-medium ml-1">(200 verified reviews)</span>
          </div>

          {/* Pricing */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              Rs. {Number(product.price).toLocaleString()}
            </span>
            <span className="text-sm text-[#999] line-through">
              Rs. {originalPrice.toLocaleString()}
            </span>
            <span className="tag-badge tag-sale">35% OFF</span>
          </div>

          {/* Stock availability */}
          <div className="mt-3">
            {isOutOfStock ? (
              <span className="text-xs font-bold text-rose-700">Out of Stock</span>
            ) : (
              <span className="text-xs font-semibold text-emerald-700">
                In Stock ({product.stock} units available)
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mt-6 border-t border-[#F2ECE4] pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#777] mb-2">
              Style Notes & Silhouette
            </h3>
            <p className="text-xs sm:text-sm text-[#555] leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Purchase Actions */}
          {!isOutOfStock ? (
            <div className="mt-8 space-y-3.5 border-t border-[#F2ECE4] pt-6">
              <div className="flex flex-wrap items-center gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-[#D8D2C7] bg-white rounded-sm">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-[#555] hover:bg-[#FAF7F2] disabled:opacity-40"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-10 text-center font-bold text-xs text-[#1A1A1A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxPurchase}
                    onClick={() => setQuantity((q) => Math.min(maxPurchase, q + 1))}
                    className="p-2.5 text-[#555] hover:bg-[#FAF7F2] disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="btn-outline-dark flex-1 !h-11 !text-xs font-bold uppercase tracking-wider"
                >
                  {justAdded ? (
                    <span className="flex items-center gap-1.5 text-[#C89B3C]">
                      <Check size={16} /> Added to Bag
                    </span>
                  ) : (
                    "Add to Cart"
                  )}
                </button>

                {/* Buy Now button */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-gold-square flex-1 !h-11 !text-xs font-bold uppercase tracking-wider"
                >
                  Buy Now
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 p-4 text-center text-xs font-semibold text-[#888] bg-[#F3EFEA]">
              This style is currently sold out. Please contact support or explore our other picks.
            </div>
          )}

          {/* Trust strip */}
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#F2ECE4] pt-6 text-[11px] text-[#666]">
            <div className="flex items-center gap-2">
              <Truck size={17} className="text-[#C89B3C]" />
              <span>Free courier delivery over Rs. 3,000</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard size={17} className="text-[#C89B3C]" />
              <span>Cash on Delivery across Pakistan</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw size={17} className="text-[#C89B3C]" />
              <span>30-Day effortless exchange & return</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#C89B3C]" />
              <span>100% Certified authentic designer item</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#EBE6DF] pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-2xl font-bold text-[#1A1A1A]">
              Complete The Look
            </h2>
            <Link
              to="/products"
              className="text-xs font-semibold text-[#C89B3C] hover:underline"
            >
              Explore all →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
