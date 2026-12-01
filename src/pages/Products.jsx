import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, Sparkles, RotateCcw } from "lucide-react";
import { api } from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // URL query params
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const featured = searchParams.get("featured") === "true";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // Fetch categories once
  useEffect(() => {
    let active = true;

    api.categories()
      .then((data) => {
        if (active) setCategories(data.categories || []);
      })
      .catch((err) => {
        console.error("Failed to load categories:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  // Fetch products whenever filters or page changes
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      params.set("limit", "15");
      params.set("page", String(page));

      if (search.trim()) params.set("search", search.trim());
      if (category.trim()) {
        // Find by ID or slug/name
        const matchedCat = categories.find(
          (c) => c._id === category || c.slug === category.toLowerCase() || c.name.toLowerCase() === category.toLowerCase()
        );
        params.set("category", matchedCat ? matchedCat._id : category.trim());
      }
      if (minPrice !== "" && !isNaN(Number(minPrice))) params.set("minPrice", minPrice);
      if (maxPrice !== "" && !isNaN(Number(maxPrice))) params.set("maxPrice", maxPrice);
      if (featured) params.set("featured", "true");

      try {
        const data = await api.products(`?${params.toString()}`);
        if (active) {
          setProducts(data.products || []);
          setPagination({
            page: data.pagination?.page || 1,
            pages: data.pagination?.pages || 1,
            total: data.total || 0,
          });
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load collection");
      } finally {
        if (active) setLoading(false);
      }
    }

    const debounceTimer = setTimeout(loadProducts, 200);

    return () => {
      active = false;
      clearTimeout(debounceTimer);
    };
  }, [search, category, minPrice, maxPrice, featured, page, categories]);

  function updateFilter(key, value) {
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      if (value !== null && value !== "" && value !== false) {
        params.set(key, String(value));
      } else {
        params.delete(key);
      }
      params.delete("page");
      return params;
    }, { replace: true });
  }

  function clearAllFilters() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  function changePage(nextPage) {
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      if (nextPage > 1) {
        params.set("page", String(nextPage));
      } else {
        params.delete("page");
      }
      return params;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const hasActiveFilters = Boolean(search || category || minPrice || maxPrice || featured);

  return (
    <main className="container-vogue py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EBE6DF] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C89B3C]">
            <span className="w-8 h-px bg-[#C89B3C]" />
            <span>Voguelane Collection</span>
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
            Curated Fashion Catalog
          </h1>
          <p className="mt-1 text-xs text-[#777]">
            Showing refined styles designed to bring confidence and modern sophistication.
          </p>
        </div>

        <button
          onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
          className="btn-outline-dark lg:hidden self-start sm:self-auto flex items-center gap-2"
        >
          <SlidersHorizontal size={15} />
          <span>Filters</span>
          {hasActiveFilters && <span className="h-1.5 w-1.5 rounded-full bg-[#C89B3C]" />}
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Filter Sidebar */}
        <aside
          className={`space-y-6 lg:block ${
            filterDrawerOpen
              ? "fixed inset-0 z-50 overflow-y-auto bg-white p-6 lg:static lg:p-0"
              : "hidden"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#EBE6DF] pb-4 lg:hidden">
            <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Filter Collection</h3>
            <button
              onClick={() => setFilterDrawerOpen(false)}
              className="p-1 text-[#888] hover:text-[#1A1A1A]"
            >
              <X size={20} />
            </button>
          </div>

          <div className="card-vogue p-5 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-sm text-[#1A1A1A] flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-[#C89B3C]" />
                <span>Filters</span>
              </h3>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                >
                  <RotateCcw size={11} /> Reset
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1.5">
                Search
              </label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
                <input
                  type="text"
                  placeholder="e.g. dress, blazer..."
                  value={search}
                  onChange={(e) => updateFilter("search", e.target.value)}
                  className="input-vogue pl-9 text-xs !min-h-[2.4rem]"
                />
              </div>
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="input-vogue text-xs !min-h-[2.4rem]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price limits */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#777] mb-1.5">
                Price Range (Rs.)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  min="0"
                  value={minPrice}
                  onChange={(e) => updateFilter("minPrice", e.target.value)}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => updateFilter("maxPrice", e.target.value)}
                  className="input-vogue text-xs !min-h-[2.4rem]"
                />
              </div>
            </div>

            {/* Featured Checkbox */}
            <div className="pt-2 border-t border-[#F2ECE4]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => updateFilter("featured", e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#C89B3C] text-[#C89B3C] focus:ring-[#C89B3C]"
                />
                <span className="text-xs font-semibold text-[#444] flex items-center gap-1">
                  <Sparkles size={13} className="text-[#C89B3C]" />
                  Featured items only
                </span>
              </label>
            </div>

            <div className="pt-2 lg:hidden">
              <button
                onClick={() => setFilterDrawerOpen(false)}
                className="btn-gold w-full text-xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-xs text-[#777]">
              {loading
                ? "Loading catalog..."
                : `Showing ${products.length} of ${pagination.total} fashion items`}
            </p>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {search && (
                  <span className="inline-flex items-center gap-1 bg-white border border-[#EBE6DF] px-2 py-0.5 text-[11px] text-[#444] rounded-sm">
                    Search: "{search}"
                    <button onClick={() => updateFilter("search", "")}><X size={11} /></button>
                  </span>
                )}
                {category && (
                  <span className="inline-flex items-center gap-1 bg-white border border-[#EBE6DF] px-2 py-0.5 text-[11px] text-[#444] rounded-sm">
                    Category selected
                    <button onClick={() => updateFilter("category", "")}><X size={11} /></button>
                  </span>
                )}
                {(minPrice || maxPrice) && (
                  <span className="inline-flex items-center gap-1 bg-white border border-[#EBE6DF] px-2 py-0.5 text-[11px] text-[#444] rounded-sm">
                    Price: Rs. {minPrice || "0"} - {maxPrice || "Max"}
                    <button onClick={() => { updateFilter("minPrice", ""); updateFilter("maxPrice", ""); }}><X size={11} /></button>
                  </span>
                )}
                {featured && (
                  <span className="inline-flex items-center gap-1 bg-white border border-[#EBE6DF] px-2 py-0.5 text-[11px] text-[#C89B3C] rounded-sm font-semibold">
                    Featured
                    <button onClick={() => updateFilter("featured", false)}><X size={11} /></button>
                  </span>
                )}
              </div>
            )}
          </div>

          {error ? (
            <div className="p-6 text-center text-xs text-rose-700 bg-rose-50 border border-rose-200">
              {error}
            </div>
          ) : loading ? (
            <div className="py-24 text-center text-[#999]">
              <div className="inline-block h-7 w-7 animate-spin rounded-full border-2 border-solid border-[#C89B3C] border-r-transparent" />
              <p className="mt-2 text-xs">Curating gallery...</p>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((prod) => (
                  <ProductCard key={prod._id} product={prod} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => changePage(page - 1)}
                    className="btn-outline-dark !py-1.5 !px-3 text-xs"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-xs font-semibold text-[#666]">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    disabled={page >= pagination.pages}
                    onClick={() => changePage(page + 1)}
                    className="btn-outline-dark !py-1.5 !px-3 text-xs"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="card-vogue p-12 text-center">
              <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">No matching styles found</h3>
              <p className="mt-1 text-xs text-[#777]">
                Try refining your search terms or clearing price filters.
              </p>
              {hasActiveFilters && (
                <button onClick={clearAllFilters} className="btn-gold-square mt-4">
                  Reset All Filters
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
