import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useWishlist } from "../context/useWishlist";

function WishlistPage() {
  const { products, loading } = useWishlist();

  return (
    <div className="shop-page">
      <h1>My wishlist</h1>

      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>
          Your wishlist is empty. <Link to="/shop">Go to the shop</Link>
        </p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;