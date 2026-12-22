import { Link } from "react-router-dom";
import { useCart } from "../context/useCart";
import imageUrl from "../api/imageUrl";

// Small line icons
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const ReturnIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
  </svg>
);

function CartPage() {
  const { items, dispatch, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="cart-page cart-empty">
        <h1>Your cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/shop" className="button-main">Go to the shop</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Your cart</h1>

      <div className="cart-layout">
        {/* Left: the products */}
        <div>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item._id} className="cart-item">
                {item.image ? (
                  <img src={imageUrl(item.image)} alt={item.name} />
                ) : (
                  <div className="no-photo">No photo</div>
                )}

                <div className="cart-item-info">
                  <h2>{item.name}</h2>
                  {item.category && <p className="cart-item-category">{item.category}</p>}

                  <div className="cart-qty">
                    <button
                      type="button"
                      aria-label={`One less ${item.name}`}
                      disabled={item.qty === 1}
                      onClick={() => dispatch({ type: "UPDATE_QTY", id: item._id, qty: item.qty - 1 })}
                    >
                      −
                    </button>
                    <span aria-label="Quantity">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`One more ${item.name}`}
                      disabled={item.qty >= item.stock}
                      onClick={() => dispatch({ type: "UPDATE_QTY", id: item._id, qty: item.qty + 1 })}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="cart-remove"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => dispatch({ type: "REMOVE_ITEM", id: item._id })}
                >
                  <TrashIcon />
                </button>

                <strong className="cart-line-total">{item.price * item.qty} EGP</strong>
              </li>
            ))}
          </ul>

          <div className="cart-links">
            <Link to="/shop" className="button-outline">← Continue shopping</Link>
            <button type="button" className="button-outline button-danger" onClick={() => dispatch({ type: "CLEAR" })}>
              Clear cart
            </button>
          </div>
        </div>

        {/* Right: the summary */}
        <aside className="cart-summary" aria-label="Order summary">
          <h2>Order Summary</h2>
          <p className="summary-row">
            <span>Subtotal</span>
            <span>{total} EGP</span>
          </p>
          <p className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </p>
          <p className="summary-row summary-total">
            <span>Total:</span>
            <span>{total} EGP</span>
          </p>

          <Link to="/checkout" className="button-main checkout-button">
            Proceed to Checkout
          </Link>

          <ul className="summary-notes">
            <li><LockIcon /> Secure checkout</li>
            <li><ReturnIcon /> Free returns within 14 days</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default CartPage;