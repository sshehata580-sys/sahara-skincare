import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/api";
import imageUrl from "../api/imageUrl";
import Reviews from "../components/Reviews";
import { useCart } from "../context/useCart";

function ProductPage() {
  const { id } = useParams();
  const { items, dispatch } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load the product"));
  }, [id]);

  const inCart = items.find((item) => item._id === id);
  const noMore = inCart && product && inCart.qty >= product.stock;

  return (
    <div className="product-page">
      <Link to="/shop" className="back-link">← Back to the shop</Link>

      {error && <p className="error-msg" role="alert">{error}</p>}
      {!product && !error && <p>Loading...</p>}

      {product && (
        <>
          <div className="product-details">
            {product.image ? (
              <img src={imageUrl(product.image)} alt={product.name} />
            ) : (
              <div className="no-photo">No photo</div>
            )}

            <div>
              <p>{product.category?.name}</p>
              <h1>{product.name}</h1>
              <p>{product.description}</p>
              <p className="product-price">{product.price} EGP</p>

              {product.stock === 0 ? (
                <p className="out-of-stock">Out of stock</p>
              ) : (
                <button
                  type="button"
                  disabled={noMore}
                  onClick={() => dispatch({ type: "ADD_ITEM", product })}
                >
                  {noMore ? "No more in stock" : "Add to cart"}
                </button>
              )}
            </div>
          </div>

          <Reviews productId={id} />
        </>
      )}
    </div>
  );
}

export default ProductPage;