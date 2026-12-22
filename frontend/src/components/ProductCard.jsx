import { Link } from "react-router-dom";
import imageUrl from "../api/imageUrl";
import { useCart } from "../context/useCart";
import WishlistButton from "./wishlistButton";

function ProductCard({ product }) {
  const { items, dispatch } = useCart();

  const inCart = items.find((item) => item._id === product._id);
  const noMore = inCart && inCart.qty >= product.stock;

  return (
    <article className="product-card">
      <WishlistButton product={product} />
      {product.image ? (
        <img src={imageUrl(product.image)} alt={product.name} loading="lazy" />
      ) : (
        <div className="no-photo">No photo</div>
      )}

      <div className="product-info">
        <p className="product-category">{product.category?.name}</p>
       <h2>
  <Link to={`/products/${product._id}`}>{product.name}</Link>
</h2>
        <p className="product-price">{product.price} EGP</p>

        {product.stock === 0 ? (
          <p className="out-of-stock">Out of stock</p>
        ) : (
          <button
            type="button"
            className="add-to-cart"
            disabled={noMore}
            onClick={() => dispatch({ type: "ADD_ITEM", product })}
          >
            {noMore ? "No more in stock" : "Add to cart"}
          </button>
        )}
      </div>
    </article>
  );
}

export default ProductCard;