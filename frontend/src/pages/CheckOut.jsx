import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useCart } from "../context/useCart";
import FieldError from "../components/FieldError";

const emptyAddress = { fullName: "", phone: "", address: "", city: "" };

function CheckoutPage() {
  const { items, dispatch, total } = useCart();
  const [address, setAddress] = useState(emptyAddress);
  const [order, setOrder] = useState(null); // the saved order, after it works
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      // Send only the ids and quantities: the server finds the prices itself
      const res = await api.post("/orders", {
        items: items.map((item) => ({ product: item._id, qty: item.qty })),
        shippingAddress: address,
      });
      setOrder(res.data);
      dispatch({ type: "CLEAR" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not place the order");
      setFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSaving(false);
    }
  };

  if (order) {
    return (
      <div className="checkout-page">
        <h1>Thank you for your order</h1>
        <p>Order number: <Link to={`/orders/${order._id}`}>{order._id}</Link></p>
        <p>Total: {order.total} EGP, cash on delivery</p>
        <p>
          We will deliver to {order.shippingAddress.address}, {order.shippingAddress.city}.
        </p>
        <Link to="/shop" className="button-main">Continue shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/shop" className="button-main">Go to the shop</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Link to="/cart" className="back-link">← Back to cart</Link>
      <h1>Checkout</h1>

      <section className="order-summary">
        <h2>Your order</h2>
        <ul>
          {items.map((item) => (
            <li key={item._id}>
              <span>
                {item.name} × {item.qty}
              </span>
              <span>{item.price * item.qty} EGP</span>
            </li>
          ))}
        </ul>
        <p className="order-total">
          <span>Total</span>
          <span>{total} EGP</span>
        </p>
      </section>

      <form onSubmit={handleSubmit} noValidate>
        <h2>Shipping address</h2>

        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          name="fullName"
          autoComplete="name"
          value={address.fullName}
          onChange={handleChange}
          required
        />
        <FieldError message={fieldErrors.fullName} />

        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          placeholder="01012345678"
          autoComplete="tel"
          value={address.phone}
          onChange={handleChange}
          required
        />
        <FieldError message={fieldErrors.phone} />

        <label htmlFor="address">Address</label>
        <input
          id="address"
          name="address"
          autoComplete="street-address"
          value={address.address}
          onChange={handleChange}
          required
        />
        <FieldError message={fieldErrors.address} />

        <label htmlFor="city">City</label>
        <input
          id="city"
          name="city"
          autoComplete="address-level2"
          value={address.city}
          onChange={handleChange}
          required
        />
        <FieldError message={fieldErrors.city} />

        {error && <p className="error-msg" role="alert">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Placing order..." : "Place order"}
        </button>
      </form>
    </div>
  );
}

export default CheckoutPage;