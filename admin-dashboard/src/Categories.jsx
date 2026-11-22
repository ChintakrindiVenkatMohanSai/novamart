
import React, { useEffect, useState } from "react";

const API_URL = `${import.meta.env.VITE_API_URL}/categories/`;

function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getCsrfToken = async () => {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/auth/csrf/`,
      { credentials: "include" }
    );
    const data = await response.json();
    return data.csrfToken;
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to load categories.");
      }

      setCategories(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const saveCategory = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const csrfToken = await getCsrfToken();

      const response = await fetch(
        editingId ? `${API_URL}${editingId}/` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken,
          },
          body: JSON.stringify({ name: name.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save category.");
      }

      setName("");
      setEditingId(null);
      setSuccess(data.message);
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const editCategory = (category) => {
    setName(category.name);
    setEditingId(category._id);
    setError("");
    setSuccess("");
  };

  const cancelEdit = () => {
    setName("");
    setEditingId(null);
    setError("");
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const csrfToken = await getCsrfToken();

      const response = await fetch(`${API_URL}${id}/`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "X-CSRFToken": csrfToken,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete category.");
      }

      if (editingId === id) {
        cancelEdit();
      }

      setSuccess(data.message);
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="content-card management-card">
      <div className="card-heading">
        <div>
          <h3>Category Management</h3>
          <p>Add, edit and manage NovaMart categories</p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={fetchCategories}
        >
          Refresh
        </button>
      </div>

      <form onSubmit={saveCategory}>
        <div className="form-group">
          <label>Category Name</label>
          <input
            type="text"
            placeholder="Enter category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : editingId
              ? "Update Category"
              : "Add Category"}
        </button>

        {editingId && (
          <button
            type="button"
            className="secondary-button"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Category ID</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="3">Loading categories...</td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan="3">No categories found.</td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category._id}>
                  <td>{category.name}</td>
                  <td>{category._id}</td>
                  <td>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => editCategory(category)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deleteCategory(category._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Categories;
