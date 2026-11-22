
import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  Package,
  X,
} from "lucide-react";
import "./Products.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

// Get Django CSRF token
async function getCsrfToken() {
  const response = await fetch(`${API_URL}/auth/csrf/`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not get security token.");
  }

  const data = await response.json();
  return data.csrfToken;
}

const emptyForm = {
  name: "",
  category: "Shirts",
  price: "",
  stock: "",
  description: "",
  image: "",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  // Load products
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/products/`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || data?.error || "Could not load products."
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("The products API did not return a list.");
      }

      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Add product
  const handleAddProduct = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const csrfToken = await getCsrfToken();

      const response = await fetch(`${API_URL}/products/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail ||
          data?.error ||
          "Could not add product. Check your admin permissions."
        );
      }

      setMessage("Product added successfully.");
      setForm(emptyForm);
      setShowForm(false);

      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDelete = async (product) => {
    const id = product._id || product.id;

    if (!id) {
      setError("This product has no ID and cannot be deleted.");
      return;
    }

    if (!window.confirm(`Delete "${product.name}"?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const csrfToken = await getCsrfToken();

      const response = await fetch(
        `${API_URL}/products/${encodeURIComponent(id)}/`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "X-CSRFToken": csrfToken,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data?.detail || data?.error || "Could not delete product."
        );
      }

      setMessage("Product deleted successfully.");

      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // Search products
  const filteredProducts = products.filter((product) =>
    `${product.name || product.title || ""} ${product.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="products-page">

      {/* Heading */}
      <div className="products-heading">
        <div>
          <h2>All Products</h2>
          <p>Manage the products in your NovaMart store.</p>
        </div>

        <button
          className="products-add-button"
          onClick={() => {
            setError("");
            setMessage("");
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Search and refresh */}
      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product or category..."
          />
        </div>

        <button
          className="products-refresh"
          onClick={loadProducts}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="products-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="products-alert success">
          {message}
        </div>
      )}

      {/* Add product form */}
      {showForm && (
        <div className="products-form-card">

          <div className="products-form-heading">
            <h3>Add New Product</h3>

            <button
              className="products-close"
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleAddProduct}>
            <div className="products-form-grid">

              <label>
                Product name *

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Example: Men's Casual Shirt"
                />
              </label>

              <label>
                Category *

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option>Shirts</option>
                  <option>Pants</option>
                  <option>Shoes</option>
                  <option>Electronics</option>
                  <option>Sandals</option>
                  <option>Groceries</option>
                  <option>Accessories</option>
                  <option>Bags</option>
                  <option>Beauty</option>
                  <option>Sports</option>
                  <option>Home & Kitchen</option>
                  <option>Women's Fashion</option>
                </select>
              </label>

              <label>
                Price (₹) *

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                  placeholder="999"
                />
              </label>

              <label>
                Stock quantity *

                <input
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  placeholder="25"
                />
              </label>

              <label className="full-width">
                Image URL

                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/product.jpg"
                />
              </label>

              <label className="full-width">
                Description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your product..."
                />
              </label>

            </div>

            <div className="products-form-actions">

              <button
                type="button"
                className="products-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="products-add-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Product"}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Product inventory */}
      <div className="products-table-card">

        <div className="products-table-title">
          <div>
            <h3>Product Inventory</h3>
            <p>{filteredProducts.length} products found</p>
          </div>

          <Package size={24} />
        </div>

        {loading ? (
          <div className="products-empty">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={42} />
            <h3>No products found</h3>
            <p>Add a product or change your search.</p>
          </div>
        ) : (
          <div className="products-table-scroll">

            <table className="products-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id || product.id}>

                    <td>
                      <div className="products-name-cell">

                        <img
                          src={
                            product.image ||
                            "https://placehold.co/60x60?text=Item"
                          }
                          alt={product.name || "Product"}
                          onError={(event) => {
                            event.currentTarget.src =
                              "https://placehold.co/60x60?text=Item";
                          }}
                        />

                        <strong>
                          {product.name || product.title || "Unnamed"}
                        </strong>

                      </div>
                    </td>

                    <td>{product.category || "General"}</td>

                    <td>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{product.stock ?? 0}</td>

                    <td>
                      <button
                        className="products-delete-button"
                        onClick={() => handleDelete(product)}
                        title="Delete product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default Products;
