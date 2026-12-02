const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3007/api"
).replace(/\/+$/, "");

export const getToken = () => localStorage.getItem("adminToken");

export const setToken = (token) => {
  localStorage.setItem("adminToken", token);
};

export const removeToken = () => {
  localStorage.removeItem("adminToken");
};

export async function apiRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Cannot connect to API server (${API_URL}). Please make sure the backend server is running.`
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // If unauthorized on protected routes, wipe token
    if (response.status === 401 && path !== "/admin/login" && path !== "/admin/create") {
      removeToken();
    }

    throw new Error(data.message || data.error || "Something went wrong");
  }

  return data;
}

export const api = {
  // Public Store APIs
  products: (params = "") => apiRequest(`/products${params}`),
  product: (id) => apiRequest(`/products/${id}`),
  categories: () => apiRequest("/categories"),

  // Public Order API (Guest checkout)
  createOrder: (body) =>
    apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // Admin Auth APIs
  adminCreate: (body) =>
    apiRequest("/admin/create", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  adminLogin: (body) =>
    apiRequest("/admin/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  adminVerify: () => apiRequest("/admin/verify"),

  adminLogout: () =>
    apiRequest("/admin/logout", {
      method: "POST",
    }),

  // Admin Dashboard API
  dashboard: () => apiRequest("/admin/dashboard"),

  // Admin Product APIs
  createProduct: (body) =>
    apiRequest("/admin/products", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateProduct: (id, body) =>
    apiRequest(`/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteProduct: (id) =>
    apiRequest(`/admin/products/${id}`, {
      method: "DELETE",
    }),

  // Admin Category APIs
  createCategory: (body) =>
    apiRequest("/admin/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateCategory: (id, body) =>
    apiRequest(`/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteCategory: (id) =>
    apiRequest(`/admin/categories/${id}`, {
      method: "DELETE",
    }),

  // Admin Order APIs
  orders: (params = "") => apiRequest(`/admin/orders${params}`),
  order: (id) => apiRequest(`/admin/orders/${id}`),

  updateOrderStatus: (id, status) =>
    apiRequest(`/admin/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  updatePaymentStatus: (id, paymentStatus) =>
    apiRequest(`/admin/orders/${id}/payment`, {
      method: "PUT",
      body: JSON.stringify({ paymentStatus }),
    }),
};