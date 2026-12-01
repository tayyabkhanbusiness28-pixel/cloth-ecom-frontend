import { useEffect, useState } from "react";
import {
  Pencil,
  Plus,
  Trash2,
  X,
  Search,
  Sparkles,
  Package,
  Layers,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { api } from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "10",
  category: "",
  image: "",
  isActive: true,
  featured: false,
};

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters for Admin Table
  const [adminSearch, setAdminSearch] = useState("");
  const [adminCategory, setAdminCategory] = useState("");

  async function loadData() {
    setFetchLoading(true);
    try {
      const [productRes, categoryRes] = await Promise.all([
        api.products("?limit=100"),
        api.categories(),
      ]);
      setProducts(productRes.products || []);
      setCategories(categoryRes.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load products and categories");
    } finally {
      setFetchLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function startAdd() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category: categories[0]?._id || "",
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? 0,
      category: product.category?._id || product.category || categories[0]?._id || "",
      image: product.image || "",
      isActive: product.isActive ?? true,
      featured: product.featured ?? false,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function updateField(e) {
    const { name, value, type, checked } = e.target;
    setForm((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function saveProduct(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.description.trim() || !form.category) {
      setError("Name, description, and category are required.");
      setLoading(false);
      return;
    }

    const priceNum = Number(form.price);
    const stockNum = Number(form.stock);

    if (isNaN(priceNum) || priceNum < 0) {
      setError("Please enter a valid positive price.");
      setLoading(false);
      return;
    }

    if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      setError("Stock must be an integer greater than or equal to 0.");
      setLoading(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: priceNum,
      stock: stockNum,
      category: form.category,
      image: form.image.trim(),
      featured: Boolean(form.featured),
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingId) {
        await api.updateProduct(editingId, payload);
        setSuccess("Product updated successfully!");
      } else {
        await api.createProduct(payload);
        setSuccess("New product added successfully!");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to save product.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSoftDelete(id, name) {
    if (!window.confirm(`Are you sure you want to deactivate "${name}" from store?`)) {
      return;
    }

    try {
      await api.deleteProduct(id);
      setSuccess(`Product "${name}" deactivated.`);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to deactivate product.");
    }
  }

  // Filter products locally for table
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !adminSearch.trim() ||
      p.name.toLowerCase().includes(adminSearch.trim().toLowerCase()) ||
      p.description?.toLowerCase().includes(adminSearch.trim().toLowerCase());

    const matchesCategory =
      !adminCategory ||
      p.category?._id === adminCategory ||
      p.category === adminCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Products Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update inventory, manage pricing, and curate featured items.
          </p>
        </div>

        <button onClick={startAdd} className="btn-primary !h-11">
          <Plus size={18} /> Add New Product
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-xs sm:text-sm text-rose-700 border border-rose-200 flex items-start gap-2.5">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-700 border border-emerald-200 flex items-start gap-2.5">
          <CheckCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Success</p>
            <p>{success}</p>
          </div>
        </div>
      )}

      {/* Table Filter Controls */}
      <div className="card p-4 grid gap-3 sm:grid-cols-[1fr_240px]">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search products by title or keywords..."
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            className="input pl-10 text-sm"
          />
        </div>

        <div className="relative">
          <Layers size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={adminCategory}
            onChange={(e) => setAdminCategory(e.target.value)}
            className="input pl-10 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        {fetchLoading ? (
          <div className="py-20 text-center text-slate-400">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
            <p className="mt-2 text-sm">Loading product catalog...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4 sm:px-6">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Inventory</th>
                  <th className="p-4">Badges</th>
                  <th className="p-4 text-right sm:pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                          {prod.image ? (
                            <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                              img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 line-clamp-1">{prod.name}</p>
                          <p className="text-xs text-slate-400 line-clamp-1">{prod.description}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-xs font-semibold text-slate-600">
                      {prod.category?.name || "General"}
                    </td>

                    <td className="p-4 font-black text-slate-900">
                      Rs. {Number(prod.price).toLocaleString()}
                    </td>

                    <td className="p-4">
                      {prod.stock <= 0 ? (
                        <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">
                          0 (Out of stock)
                        </span>
                      ) : prod.stock <= 5 ? (
                        <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                          {prod.stock} (Low stock)
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                          {prod.stock} in stock
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {prod.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                            <Sparkles size={11} /> Featured
                          </span>
                        )}
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            prod.isActive ? "badge-active" : "badge-inactive"
                          }`}
                        >
                          {prod.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-right sm:pr-6">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(prod)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Edit Product"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSoftDelete(prod._id, prod.name)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                          title="Deactivate Product"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-12 text-center text-slate-400">
                      No products found. Click "Add New Product" to populate your store catalog.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {editingId ? "Update Item" : "Create New Item"}
                </span>
                <h2 className="text-xl font-black text-slate-900">
                  {editingId ? "Edit Product" : "New Store Product"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Product Title <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Wireless Noise-Cancelling Headphones"
                    value={form.name}
                    onChange={updateField}
                    className="input"
                  />
                </label>

                <label className="sm:col-span-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Category <span className="text-rose-500">*</span>
                  </span>
                  <select
                    name="category"
                    required
                    value={form.category}
                    onChange={updateField}
                    className="input"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sm:col-span-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Price (PKR / Rs.) <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="number"
                    name="price"
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g. 4500"
                    value={form.price}
                    onChange={updateField}
                    className="input"
                  />
                </label>

                <label className="sm:col-span-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Stock Quantity <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="number"
                    name="stock"
                    required
                    min="0"
                    step="1"
                    placeholder="e.g. 25"
                    value={form.stock}
                    onChange={updateField}
                    className="input"
                  />
                </label>

                <label className="sm:col-span-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Image URL
                  </span>
                  <input
                    type="url"
                    name="image"
                    placeholder="https://images.unsplash.com/..."
                    value={form.image}
                    onChange={updateField}
                    className="input"
                  />
                </label>

                <label className="sm:col-span-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Description <span className="text-rose-500">*</span>
                  </span>
                  <textarea
                    name="description"
                    required
                    rows={4}
                    placeholder="Detailed product features, specifications, and warranty details..."
                    value={form.description}
                    onChange={updateField}
                    className="input !min-h-[100px]"
                  />
                </label>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={updateField}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Sparkles size={13} className="text-amber-500" />
                    Feature this product on homepage
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={updateField}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    Product is Active & Visible in Store
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary !h-11"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary !h-11 font-bold"
                >
                  {loading
                    ? "Saving Changes..."
                    : editingId
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}