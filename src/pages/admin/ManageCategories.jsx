import { useEffect, useState } from "react";
import {
  Layers,
  Pencil,
  Plus,
  Trash2,
  X,
  Search,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { api } from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadCategories() {
    setFetchLoading(true);
    try {
      const data = await api.categories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setFetchLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function startEdit(cat) {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      image: cat.image || "",
      isActive: cat.isActive ?? true,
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

  async function saveCategory(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Category name is required.");
      setLoading(false);
      return;
    }

    try {
      if (editingId) {
        await api.updateCategory(editingId, {
          name: form.name.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          isActive: Boolean(form.isActive),
        });
        setSuccess("Category updated successfully!");
      } else {
        await api.createCategory({
          name: form.name.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
        });
        setSuccess("New category added successfully!");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSoftDelete(id, name) {
    if (!window.confirm(`Deactivate category "${name}"? Products under this category might be affected.`)) {
      return;
    }

    try {
      await api.deleteCategory(id);
      setSuccess(`Category "${name}" deactivated.`);
      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to deactivate category.");
    }
  }

  const filteredCategories = categories.filter((c) => {
    return (
      !search.trim() ||
      c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.slug?.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.description?.toLowerCase().includes(search.trim().toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Structure your store catalog into organized customer collections.
          </p>
        </div>

        <button onClick={startAdd} className="btn-primary !h-11">
          <Plus size={18} /> Add Category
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

      {/* Search Input */}
      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search categories by name, slug or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10 text-sm"
          />
        </div>
      </div>

      {/* Categories Grid */}
      {fetchLoading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
          <p className="mt-2 text-sm">Loading categories...</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((cat) => (
            <div key={cat._id} className="card overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Layers size={36} />
                    </div>
                  )}

                  <div className="absolute right-3 top-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        cat.isActive ? "badge-active" : "badge-inactive"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-black text-slate-900">{cat.name}</h3>
                  <p className="font-mono text-xs text-blue-600 mt-0.5">/{cat.slug}</p>
                  {cat.description && (
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-5 pt-0 flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="btn-secondary flex-1 !h-10 text-xs font-bold"
                >
                  <Pencil size={15} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleSoftDelete(cat._id, cat.name)}
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                  title="Deactivate Category"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {filteredCategories.length === 0 && (
            <div className="card sm:col-span-2 lg:col-span-3 p-12 text-center text-slate-400">
              No categories found. Click "Add Category" above to create one.
            </div>
          )}
        </div>
      )}

      {/* Category Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {editingId ? "Update Category" : "New Collection"}
                </span>
                <h2 className="text-xl font-black text-slate-900">
                  {editingId ? "Edit Category" : "Add Store Category"}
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

            <form onSubmit={saveCategory} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Smart Watches"
                  value={form.name}
                  onChange={updateField}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Image URL
                </label>
                <input
                  type="url"
                  name="image"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={updateField}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="Brief overview of products found in this category..."
                  value={form.description}
                  onChange={updateField}
                  className="input !min-h-[80px]"
                />
              </div>

              {editingId && (
                <div className="pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={form.isActive}
                      onChange={updateField}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <span className="text-xs font-bold text-slate-700">
                      Category is Active and Publicly Visible
                    </span>
                  </label>
                </div>
              )}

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
                  {loading ? "Saving..." : editingId ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}