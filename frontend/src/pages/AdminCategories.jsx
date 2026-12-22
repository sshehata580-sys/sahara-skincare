import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import FieldError from "../components/FieldError";

// Small line icons for the buttons
const PencilIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null); // null = adding a new one
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // READ: load the categories once, when the page opens
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setError("Could not load categories"))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setFieldErrors({});
    setName("");
    setDescription("");
    setEditingId(null);
  };

  // CREATE or UPDATE: the same form does both
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      if (editingId) {
        const res = await api.put(`/categories/${editingId}`, { name, description });
        setCategories(categories.map((c) => (c._id === editingId ? res.data : c)));
      } else {
        const res = await api.post("/categories", { name, description });
        setCategories([...categories, res.data]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save category");
      setFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSaving(false);
    }
  };

  // Put the chosen category in the form
  const handleEdit = (category) => {
    setError("");
    setFieldErrors({});
    setEditingId(category._id);
    setName(category.name);
    setDescription(category.description || "");
  };

  // DELETE
  const handleDelete = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    setError("");
    try {
      await api.delete(`/categories/${category._id}`);
      setCategories(categories.filter((c) => c._id !== category._id));
      if (editingId === category._id) resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete category");
    }
  };

  // SEARCH: only show the categories whose name or description has the words
  const words = search.trim().toLowerCase();
  const shown = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(words) ||
      (c.description || "").toLowerCase().includes(words)
  );

  return (
    <div className="categories-page">
      <Link to="/admin" className="back-link">← Back to dashboard</Link>

      <header className="categories-header">
        <h1>Categories Management</h1>
        <p>Organize and manage your product catalog categories</p>
      </header>

      {error && <p className="error-msg" role="alert">{error}</p>}

      <div className="categories-layout">
        {/* Left: add or edit */}
        <form className="cat-card cat-form" onSubmit={handleSubmit} noValidate>
          <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
          <p className="cat-card-note">
            {editingId ? "Change the name or the description" : "Create a new product grouping"}
          </p>

          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            placeholder="e.g. Body Care"
            onChange={(e) => setName(e.target.value)}
            required
          />
          <FieldError message={fieldErrors.name} />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows="4"
            value={description}
            placeholder="e.g. Soothing and hydrating care for the whole body"
            onChange={(e) => setDescription(e.target.value)}
          />
          <FieldError message={fieldErrors.description} />

          <button type="submit" className="button-main cat-submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save Changes" : "+ Add Category"}
          </button>
          {editingId && (
            <button type="button" className="button-outline cat-cancel" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>

        {/* Right: the list */}
        <section className="cat-card cat-list" aria-labelledby="all-categories">
          <div className="cat-list-top">
            <h2 id="all-categories">
              All Categories <span className="cat-count">({categories.length})</span>
            </h2>
            <div className="cat-search">
              <SearchIcon />
              <input
                type="search"
                aria-label="Search categories"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="cat-note">Loading...</p>
          ) : categories.length === 0 ? (
            <p className="cat-note">No categories yet. Add the first one.</p>
          ) : shown.length === 0 ? (
            <p className="cat-note">No category matches "{search}".</p>
          ) : (
            <div className="table-box">
              <table>
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th className="cat-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((category) => (
                    <tr
                      key={category._id}
                      className={editingId === category._id ? "cat-editing" : ""}
                    >
                      <td className="cat-name">{category.name}</td>
                      <td>{category.description}</td>
                      <td className="cat-actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${category.name}`}
                          onClick={() => handleEdit(category)}
                        >
                          <PencilIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => handleDelete(category)}
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && categories.length > 0 && (
            <p className="cat-footer">
              Showing {shown.length === 0 ? 0 : `1-${shown.length}`} of {categories.length} categories
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminCategoriesPage;