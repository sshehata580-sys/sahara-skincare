import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import ProductCard from "../components/ProductCard";

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(""); // "" = All
  const [result, setResult] = useState({ category: null, products: [] });
  const [error, setError] = useState("");

  // Load the categories once, for the round buttons
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  // Load the 4 newest products each time the category changes
  useEffect(() => {
    api
      .get("/products", { params: { category, limit: 4, sort: "-createdAt" } })
      .then((res) => {
        setResult({ category, products: res.data.products });
        setError("");
      })
      .catch(() => setError("Could not load the products"));
  }, [category]);

  // Still loading when the products are for another category
  const loading = !error && result.category !== category;

  return (
    <div className="home-page">
      {/* The big photo and title */}
      <section className="hero">
        <div className="hero-photo" role="img" aria-label="Sahara moisturizer and serum on a stone" />
        <div className="hero-text">
          <p className="hero-eyebrow">New collection</p>
          <h1>Desert-Resilient Skincare</h1>
          <p className="hero-intro">
            Formulated with botanical resilience to defend, hydrate, and protect
            your skin barrier under the sun.
          </p>
          <div className="hero-buttons">
            <Link to="/shop" className="button-main">Shop Now</Link>
            <a href="#new-arrivals" className="button-outline">See New Arrivals</a>
          </div>
        </div>
      </section>

      {/* The round category buttons */}
      <div className="category-chips" aria-label="Choose a category">
        <button
          type="button"
          aria-pressed={category === ""}
          onClick={() => setCategory("")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            aria-pressed={category === c._id}
            onClick={() => setCategory(c._id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* The newest products */}
      <section id="new-arrivals" className="home-products">
        <h2>New Arrivals</h2>
        <p className="home-subtitle">Fresh desert barrier protection</p>

        {error && <p className="error-msg" role="alert">{error}</p>}
        {loading && <p className="home-note">Loading...</p>}
        {!loading && !error && result.products.length === 0 && (
          <p className="home-note">No products in this category yet.</p>
        )}

        {!loading && !error && (
          <div className="product-grid">
            {result.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        <p className="home-more">
          <Link to="/shop" className="button-outline">See all products</Link>
        </p>
      </section>
    </div>
  );
}

export default HomePage;