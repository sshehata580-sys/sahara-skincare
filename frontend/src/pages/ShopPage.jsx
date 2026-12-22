import { useEffect, useState } from "react";
import api from "../api/api";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";

const noFilters = { search: "", category: "", minPrice: "", maxPrice: "", sort: "-createdAt", page: 1 };

function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(noFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  // Load the categories once, for the dropdown
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setError("Could not load categories"));
  }, []);

  // Load the products again every time a filter changes
  useEffect(() => {
    let ignore = false;

    api
      .get("/products", { params: filters })
      .then((res) => {
        if (ignore) return;
       setProducts(res.data.products);
setTotalPages(res.data.totalPages);
        setError("");
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.response?.data?.message || "Could not load products");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // If the filters change again, ignore the old answer
    return () => {
      ignore = true;
    };
  }, [filters]);

 const handleChange = (e) => {
  setLoading(true);
  setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
};

const handlePageChange = (page) => {
  setLoading(true);
  setFilters({ ...filters, page });
  window.scrollTo(0, 0);
};

const clearFilters = () => {
  setLoading(true);
  setSearch("");
  setFilters({ ...noFilters });
};

  // Debounce: wait until the customer stops typing for 400 ms, then search
useEffect(() => {
  const timer = setTimeout(() => {
    setFilters((old) => (old.search === search ? old : { ...old, search, page: 1 }));
  }, 400);

  // Another letter was typed: cancel the old timer
  return () => clearTimeout(timer);
}, [search]);

  return (
    <div className="shop-page">
      <h1>Shop</h1>

      <div className="search-box">
  <label htmlFor="search">Search</label>
  <input
    id="search"
    type="search"
    placeholder="Search by product name"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
</div>

      <div className="filters">
        <div>
          <label htmlFor="category">Category</label>
          <select id="category" name="category" value={filters.category} onChange={handleChange}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="minPrice">Lowest price</label>
          <input
            id="minPrice"
            name="minPrice"
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="maxPrice">Highest price</label>
          <input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min="0"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" value={filters.sort} onChange={handleChange}>
            <option value="-createdAt">Newest</option>
            <option value="price">Price: low to high</option>
            <option value="-price">Price: high to low</option>
          </select>
        </div>

        <button type="button" onClick={clearFilters}>Clear</button>
      </div>

      {error && <p className="error-msg" role="alert">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : error ? null : products.length === 0 ? (
        <p>No products match these filters.</p>
      ) : (
       <>
  <div className="product-grid">
    {products.map((product) => (
      <ProductCard key={product._id} product={product} />
    ))}
  </div>
  <Pagination
    page={filters.page}
    totalPages={totalPages}
    onPageChange={handlePageChange}
  />
</>
      )}
    </div>
  );
}

export default ShopPage;