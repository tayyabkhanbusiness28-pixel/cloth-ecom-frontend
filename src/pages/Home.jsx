import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, Truck, ShieldCheck, RotateCcw, Headphones, ArrowRight, Sparkles } from "lucide-react";
import { api } from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [prodData, catData] = await Promise.all([
          api.products("?limit=40"),
          api.categories(),
        ]);

        if (active) {
          setProducts(prodData.products || []);
          setCategories(catData.categories || []);
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load store data");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  function handleNewsletterSubmit(e) {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
      setNewsletterEmail("");
    }
  }

  // Pre-filter products for homepage sections
  const trendingProducts = products.slice(0, 10);
  const bestSellers = products.slice(10, 18);
  const newArrivals = products.slice(18, 26);

  // Category visual fallback mapping matching the image exactly
  const categoryTiles = [
    {
      name: "Women",
      slug: "women",
      label: "Woman",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Men",
      slug: "men",
      label: "Men",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Kids",
      slug: "kids",
      label: "Kids",
      image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Accessories",
      slug: "accessories",
      label: "Accessories",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. HERO SECTION (Dark Luxury Fashion Banner matching image) */}
      <section className="bg-[#161616] text-white overflow-hidden">
        <div className="container-vogue grid min-h-[500px] lg:min-h-[560px] items-center gap-8 lg:grid-cols-2 pt-10 pb-12 lg:py-0">
          {/* Left Text Column */}
          <div className="max-w-xl py-6 lg:py-16">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
              <span className="w-8 h-px bg-[#C89B3C]" />
              <span>Summer Collection 2026</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.12] tracking-tight">
              <span className="text-[#C89B3C]">FASHION </span>
              <span className="text-white">THAT SPEAKS</span>
              <span className="block font-bold text-white mt-1">CONFIDENCE</span>
            </h1>

            <p className="mt-6 text-xs sm:text-sm text-[#A8A29E] leading-relaxed max-w-md font-light">
              Discover refined styles designed to bring confidence, elegance, and modern
              sophistication to every season.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/products" className="btn-gold !py-3 !px-7 font-bold">
                Shop Now
              </Link>
              <Link to="/products?featured=true" className="btn-outline-gold !py-3 !px-7">
                Explore Collection
              </Link>
            </div>
          </div>

          {/* Right Fashion Model Column matching image */}
          <div className="relative flex justify-center lg:justify-end h-full">
            <div className="relative w-full max-w-md aspect-[4/5] sm:aspect-[3/4] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=85"
                alt="Voguelane Summer Collection"
                className="h-full w-full object-cover object-top filter brightness-95 contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-transparent to-transparent opacity-40 lg:opacity-20" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FIND YOUR STYLE (Category Section matching image) */}
      <section className="container-vogue">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
            <span className="w-8 h-px bg-[#C89B3C]" />
            <span>Shop By Category</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
            Find Your Style
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#777] max-w-lg">
            Explore timeless styles and modern trends crafted to express your unique sense of fashion.
          </p>
        </div>

        {/* 4 Category Cards in Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryTiles.map((tile) => {
            const matchedDbCat = categories.find(
              (c) => c.name.toLowerCase() === tile.name.toLowerCase()
            );
            const targetUrl = matchedDbCat
              ? `/products?category=${matchedDbCat._id}`
              : `/products?search=${tile.slug}`;

            return (
              <Link
                key={tile.name}
                to={targetUrl}
                className="card-vogue group flex overflow-hidden bg-white"
              >
                {/* Photo portion */}
                <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-[#F3EFEA]">
                  <img
                    src={tile.image}
                    alt={tile.label}
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Vertical white label strip on right side matching the image */}
                <div className="w-20 sm:w-24 bg-white flex flex-col items-center justify-center p-2 text-center border-l border-[#EBE6DF]">
                  <span className="font-serif text-xs sm:text-sm font-bold text-[#1A1A1A] group-hover:text-[#C89B3C] transition">
                    {tile.label}
                  </span>
                  <span className="mt-3 text-[10px] sm:text-[11px] font-semibold text-[#888] underline decoration-[#C89B3C] group-hover:text-[#C89B3C] transition whitespace-nowrap">
                    Shop Now
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. TRENDING PRODUCTS (Matching 5 product row in image - 2 rows for 10 items) */}
      <section className="container-vogue">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
              <span className="w-8 h-px bg-[#C89B3C]" />
              <span>Fashion Favorites</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              Trending Products
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#777]">
              Stay ahead of the trend with our most popular fashion picks of the season.
            </p>
          </div>

          <Link
            to="/products"
            className="text-xs font-bold text-[#C89B3C] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All ({products.length})</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div className="py-20 text-center text-[#999]">
            <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-solid border-[#C89B3C] border-r-transparent" />
            <p className="mt-2 text-xs">Loading trending collection...</p>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-sm bg-rose-50 p-4 text-xs text-rose-700 border border-rose-200">
            {error}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {trendingProducts.map((prod, idx) => (
              <ProductCard
                key={prod._id}
                product={prod}
                badge={idx % 3 === 0 ? "HOT" : idx % 3 === 1 ? "SALE" : "NEW"}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. LIMITED TIME OFFER / SUMMER SALE BANNER (Matching image) */}
      <section className="container-vogue">
        <div className="card-vogue grid overflow-hidden bg-white lg:grid-cols-2">
          {/* Left Dark Image Side (Luxury gifts/items) */}
          <div className="relative min-h-[260px] bg-[#161616] overflow-hidden flex items-center justify-center p-8">
            <img
              src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&auto=format&fit=crop&q=80"
              alt="Summer Sale"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative z-10 text-center">
              <span className="font-serif text-2xl font-light text-[#C89B3C] tracking-widest uppercase">
                Exclusive Luxury
              </span>
            </div>
          </div>

          {/* Right Cream Text Side matching image */}
          <div className="bg-[#FAF7F2] p-8 sm:p-14 flex flex-col justify-center items-start border-t lg:border-t-0 lg:border-l border-[#EBE6DF]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
              <span className="w-6 h-px bg-[#C89B3C]" />
              <span>Limited Time Offer</span>
            </div>

            <h3 className="mt-4 font-serif text-3xl sm:text-4xl font-black text-[#1A1A1A] leading-tight">
              Summer <br />
              Sale <br />
              <span className="text-[#C89B3C]">50% Off</span>
            </h3>

            <p className="mt-3 text-xs sm:text-sm text-[#666] leading-relaxed max-w-sm">
              Elevate your wardrobe with our exclusive seasonal discount on current catalog.
            </p>

            <Link to="/products?featured=true" className="btn-gold mt-6 !py-2.5 !px-6 text-xs">
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* 5. BEST SELLER SECTION (Matching image - 8 items in 4 columns) */}
      <section className="container-vogue">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
              <span className="w-8 h-px bg-[#C89B3C]" />
              <span>Most Loved</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              Best Seller
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#777]">
              Timeless wardrobe essentials favored by our most discerning clientele.
            </p>
          </div>

          <Link
            to="/products?featured=true"
            className="text-xs font-bold text-[#C89B3C] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Bestsellers</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((prod) => (
            <ProductCard key={prod._id} product={prod} badge="BEST" />
          ))}
        </div>
      </section>

      {/* 6. NEW SEASON ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="container-vogue">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
                <span className="w-8 h-px bg-[#C89B3C]" />
                <span>Just Dropped</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                New Season Arrivals
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#777]">
                Fresh silhouettes, lightweight tailoring, and signature designer pieces.
              </p>
            </div>

            <Link
              to="/products"
              className="text-xs font-bold text-[#C89B3C] hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Explore Entire Catalog</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((prod) => (
              <ProductCard key={prod._id} product={prod} badge="NEW" />
            ))}
          </div>
        </section>
      )}

      {/* 7. TRUST & PERKS (4 White Cards matching image) */}
      <section className="container-vogue">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-vogue p-5 text-center flex flex-col items-center justify-center">
            <Truck size={24} className="text-[#C89B3C] mb-2" />
            <h4 className="text-xs sm:text-sm font-bold text-[#1A1A1A]">Free Shipping</h4>
            <p className="text-[11px] text-[#777] mt-0.5">On all orders over Rs. 3,000</p>
          </div>

          <div className="card-vogue p-5 text-center flex flex-col items-center justify-center">
            <ShieldCheck size={24} className="text-[#C89B3C] mb-2" />
            <h4 className="text-xs sm:text-sm font-bold text-[#1A1A1A]">Secure Payment</h4>
            <p className="text-[11px] text-[#777] mt-0.5">Cash on delivery & Bank Transfer</p>
          </div>

          <div className="card-vogue p-5 text-center flex flex-col items-center justify-center">
            <RotateCcw size={24} className="text-[#C89B3C] mb-2" />
            <h4 className="text-xs sm:text-sm font-bold text-[#1A1A1A]">Easy Returns</h4>
            <p className="text-[11px] text-[#777] mt-0.5">30-day return policy</p>
          </div>

          <div className="card-vogue p-5 text-center flex flex-col items-center justify-center">
            <Headphones size={24} className="text-[#C89B3C] mb-2" />
            <h4 className="text-xs sm:text-sm font-bold text-[#1A1A1A]">24/7 Support</h4>
            <p className="text-[11px] text-[#777] mt-0.5">Dedicated customer care</p>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS ("What They Say" matching image) */}
      <section className="container-vogue">
        <div className="text-center max-w-md mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
            <span className="w-6 h-px bg-[#C89B3C]" />
            <span>Testimonials</span>
            <span className="w-6 h-px bg-[#C89B3C]" />
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
            What They Say
          </h2>
          <p className="mt-1 text-xs text-[#777]">
            Read genuine reflections from our valued customers across the country.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Sophia Al-Mansoor",
              city: "Lahore",
              text: "The Chiffon summer dress exceeded my expectations in fabric quality and finish. The drape is effortless and the delivery was prompt.",
            },
            {
              name: "Zainab Malik",
              city: "Karachi",
              text: "Ordered via Cash on Delivery and received it in 2 days. The tailored blazer has impeccable structure and fits true to size.",
            },
            {
              name: "Hamza Tariq",
              city: "Islamabad",
              text: "The craftsmanship on the monogram leather handbag is luxury grade. Highly recommend Voguelane for refined wardrobe staples.",
            },
          ].map((item, i) => (
            <div key={i} className="card-vogue p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-[#C89B3C]">
                  {[...Array(5)].map((_, starIdx) => (
                    <Star key={starIdx} size={13} fill="#C89B3C" stroke="#C89B3C" />
                  ))}
                </div>
                <p className="mt-4 text-xs text-[#555] leading-relaxed italic">
                  "{item.text}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F2ECE4] flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-[#EBE6DF] text-[#1A1A1A] font-serif font-bold text-xs flex items-center justify-center">
                  {item.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A1A]">{item.name}</h4>
                  <p className="text-[10px] text-[#888]">{item.city} • Verified Buyer</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER SUBSCRIBE BAR matching image */}
      <section className="bg-[#161616] text-white py-14">
        <div className="container-vogue max-w-2xl text-center">
          <h3 className="font-serif text-2xl sm:text-3xl font-normal">
            Subscribe & Save
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-[#A8A29E]">
            Be the first to hear about new arrivals, private sales, and exclusive collections.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="input-vogue flex-1 !h-11 bg-white/10 text-white placeholder:text-[#888] border-white/20 focus:bg-white focus:text-[#1A1A1A]"
            />
            <button type="submit" className="btn-gold !h-11 !px-6 text-xs whitespace-nowrap">
              {subscribed ? "Subscribed!" : "Subscribe"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
