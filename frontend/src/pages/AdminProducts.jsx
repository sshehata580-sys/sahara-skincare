import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import imageUrl from "../api/imageUrl";
import FieldError from "../components/FieldError";

const emptyForm = { name: "", description: "", price: "", stock: "", category: "" };
const LIMIT = 6; // products on one page of the list

// The tabs above the list, and what each one sends to the backend
const stockTabs = [
  { label: "All", value: "" },
  { label: "In Stock", value: "in" },
  { label: "Low Stock", value: "low" },
  { label: "Out of Stock", value: "out" },
];

// Small line icons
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

// "25 in stock", "3 left" or "Out of stock", with a colour for each
function StockPill({ stock }) {
  if (stock === 0) return <span className="stock-pill stock-out">Out of stock</span>;
  if (stock <= 5) return <span className="stock-pill stock-low">{stock} left</span>;
  return <span className="stock-pill">{stock} in stock</span>;
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = adding a new one
  const [editingImage, setEditingImage] = useState(""); // the photo it has now
  const [imageFile, setImageFile] = useState(null); // the photo the admin chose
  const [preview, setPreview] = useState(""); // a link to show the chosen photo
  const fileInput = useRef(null);
  const nameInput = useRef(null);

  const [tab, setTab] = useState("");
  const [searchText, setSearchText] = useState(""); // what the admin types
  const [search, setSearch] = useState(""); // what we send, after a short wait
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [allCount, setAllCount] = useState(0); // for "All Products (14)"
  const [reload, setReload] = useState(0); // add 1 to load the list again

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // The categories, once
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setError("Could not load categories"));
  }, []);

  // Wait until the admin stops typing, then search from page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  // The list: again when the tab, the search, the page or the data changes
  useEffect(() => {
    api
      .get("/products", { params: { page, limit: LIMIT, search, stock: tab } })
      .then((res) => {
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
        if (!tab && !search) setAllCount(res.data.total);
      })
      .catch(() => setError("Could not load products"))
      .finally(() => setLoading(false));
  }, [page, search, tab, reload]);

  // Free the preview link when it is not needed any more
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Count all products again, for "All Products (14)"
  const refreshCount = () => {
    api
      .get("/products", { params: { limit: 1 } })
      .then((res) => setAllCount(res.data.total))
      .catch(() => {});
  };

  // One function for all the inputs: the input's name says which field to change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const chooseImage = (file) => {
    setImageFile(file || null);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  // A file input can't be controlled by state, so empty it with the ref
  const clearImage = () => {
    chooseImage(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  // Drag a photo onto the box
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) chooseImage(file);
  };

  const resetForm = () => {
    setFieldErrors({});
    setForm(emptyForm);
    setEditingId(null);
    setEditingImage("");
    clearImage();
  };

  // The "+ Add Product" link at the top
  const startAdding = () => {
    resetForm();
    nameInput.current?.focus();
  };

  // CREATE or UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      // JSON can't carry a file, so send FormData
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (imageFile) {
        data.append("image", imageFile);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, data);
      } else {
        await api.post("/products", data);
      }
      resetForm();
      setReload(reload + 1);
      refreshCount();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
      setFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSaving(false);
    }
  };

  // Put the chosen product in the form
  const handleEdit = (product) => {
    setError("");
    setFieldErrors({});
    clearImage();
    setEditingId(product._id);
    setEditingImage(product.image || "");
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category?._id || "",
    });
    window.scrollTo(0, 0);
  };

  // DELETE
  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setError("");
    try {
      await api.delete(`/products/${product._id}`);
      if (editingId === product._id) resetForm();
      // If it was the last one on this page, go back one page
      if (products.length === 1 && page > 1) setPage(page - 1);
      else setReload(reload + 1);
      refreshCount();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete product");
    }
  };

  const changeTab = (value) => {
    setLoading(true);
    setTab(value);
    setPage(1);
  };

  const goToPage = (newPage) => {
    setLoading(true);
    setPage(newPage);
  };

  const first = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const last = Math.min(page * LIMIT, total);
  const photoToShow = preview || (editingImage ? imageUrl(editingImage) : "");

  return (
    <div className="products-admin-page">
      <Link to="/admin" className="back-link">← Back to dashboard</Link>

      <header className="categories-header products-header">
        <div>
          <h1>Products Management</h1>
          <p>Add, edit and organize your SAHARA skincare products</p>
        </div>
        <button type="button" className="add-link" onClick={startAdding}>
          + Add Product
        </button>
      </header>

      {error && <p className="error-msg" role="alert">{error}</p>}

      <div className="products-layout">
        {/* Left: add or edit */}
        <form className="cat-card cat-form" onSubmit={handleSubmit} noValidate>
          <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
          <p className="cat-card-note">
            {editingId ? "Change the details, then save" : "Create a new SAHARA skincare item"}
          </p>

          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            ref={nameInput}
            value={form.name}
            placeholder="e.g. Oat & Honey Foaming Wash"
            onChange={handleChange}
            required
          />
          <FieldError message={fieldErrors.name} />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows="3"
            value={form.description}
            placeholder="e.g. A gentle morning foaming cleanser..."
            onChange={handleChange}
            required
          />
          <FieldError message={fieldErrors.description} />

          <div className="form-row">
            <div>
              <label htmlFor="price">Price (EGP)</label>
              <div className="input-with-tag">
                <span aria-hidden="true">EGP</span>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <FieldError message={fieldErrors.price} />
            </div>
            <div>
              <label htmlFor="stock">Stock</label>
              <div className="input-with-tag">
                <span aria-hidden="true">#</span>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>
              <FieldError message={fieldErrors.stock} />
            </div>
          </div>

          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.category} />

          <p className="photo-label" id="photo-label">Photo</p>
          {/* The whole box is a label, so a click opens the file picker */}
          <label
            htmlFor="image"
            className={dragging ? "photo-drop dragging" : "photo-drop"}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {photoToShow ? (
              <img src={photoToShow} alt="The product photo" />
            ) : (
              <span className="photo-plus" aria-hidden="true">+</span>
            )}
            <span className="photo-text">
              {imageFile
                ? imageFile.name
                : editingImage
                  ? "Click to change the photo"
                  : "Upload product photo"}
            </span>
            <span className="photo-hint">(JPG, PNG or WEBP, up to 10 MB)</span>
          </label>
          <input
            id="image"
            type="file"
            className="visually-hidden"
            aria-labelledby="photo-label"
            accept="image/jpeg,image/png,image/webp"
            ref={fileInput}
            onChange={(e) => chooseImage(e.target.files[0])}
          />
          {imageFile && (
            <button type="button" className="photo-remove" onClick={clearImage}>
              Remove the new photo
            </button>
          )}

          <button type="submit" className="button-main cat-submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save Changes" : "+ Add Product"}
          </button>
          {editingId && (
            <button type="button" className="button-outline cat-cancel" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>

        {/* Right: the list */}
        <section className="cat-card cat-list" aria-labelledby="all-products">
          <div className="cat-list-top">
            <h2 id="all-products">All Products ({allCount})</h2>
          </div>

          <div className="list-tools">
            <div className="stock-tabs" role="group" aria-label="Show products by stock">
              {stockTabs.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  aria-pressed={tab === t.value}
                  onClick={() => changeTab(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="cat-search">
              <SearchIcon />
              <input
                type="search"
                aria-label="Search products by name"
                placeholder="Search..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="cat-note">Loading...</p>
          ) : products.length === 0 ? (
            <p className="cat-note">
              {search || tab ? "No products match." : "No products yet. Add the first one."}
            </p>
          ) : (
            <div className="table-box">
              <table>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th className="cat-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product._id}
                      className={editingId === product._id ? "cat-editing" : ""}
                    >
                      <td>
                        {product.image ? (
                          <img
                            className="product-thumb"
                            src={imageUrl(product.image)}
                            alt={product.name}
                          />
                        ) : (
                          <span className="product-thumb no-thumb">No photo</span>
                        )}
                      </td>
                      <td className="product-name-cell">{product.name}</td>
                      <td>
                        <span className="category-pill">
                          {product.category?.name || "No category"}
                        </span>
                      </td>
                      <td className="nowrap">{product.price} EGP</td>
                      <td><StockPill stock={product.stock} /></td>
                      <td className="cat-actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => handleEdit(product)}
                        >
                          <PencilIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => handleDelete(product)}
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

          {!loading && total > 0 && (
            <div className="list-footer">
              <p>Showing {first}-{last} of {total} products</p>
              <div className="list-pages">
                <button
                  type="button"
                  className="page-button"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  ‹ Previous
                </button>
                <button
                  type="button"
                  className="page-button"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  Next ›
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminProducts;
