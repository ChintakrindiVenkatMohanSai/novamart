
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

// Common API request function
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const contentType = response.headers.get("content-type");

  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object"
        ? data.detail || data.error || JSON.stringify(data)
        : data;

    throw new Error(message || `Request failed: ${response.status}`);
  }

  return data;
}

// PRODUCTS
export const getProducts = () => {
  return apiRequest("/products/");
};

export const getProduct = (id) => {
  return apiRequest(`/products/${id}/`);
};

export const createProduct = (product) => {
  return apiRequest("/products/", {
    method: "POST",
    body: JSON.stringify(product),
  });
};

export const updateProduct = (id, product) => {
  return apiRequest(`/products/${id}/`, {
    method: "PUT",
    body: JSON.stringify(product),
  });
};

export const deleteProduct = (id) => {
  return apiRequest(`/products/${id}/`, {
    method: "DELETE",
  });
};

// CATEGORIES
export const getCategories = () => {
  return apiRequest("/categories/");
};

export const createCategory = (category) => {
  return apiRequest("/categories/", {
    method: "POST",
    body: JSON.stringify(category),
  });
};

export const updateCategory = (id, category) => {
  return apiRequest(`/categories/${id}/`, {
    method: "PUT",
    body: JSON.stringify(category),
  });
};

export const deleteCategory = (id) => {
  return apiRequest(`/categories/${id}/`, {
    method: "DELETE",
  });
};

// AUTHENTICATION
export const registerUser = (user) => {
  return apiRequest("/register/", {
    method: "POST",
    body: JSON.stringify(user),
  });
};

export const loginUser = (credentials) => {
  return apiRequest("/login/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// ORDERS
export const createOrder = (order) => {
  return apiRequest("/orders/", {
    method: "POST",
    body: JSON.stringify(order),
  });
};

export const getOrders = () => {
  return apiRequest("/orders/");
};

export const getOrder = (id) => {
  return apiRequest(`/orders/${id}/`);
};

export const cancelOrder = (id) => {
  return apiRequest(`/orders/${id}/cancel/`, {
    method: "POST",
  });
};
