
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/api";
import formatDate from "../Utils/Format";
import StatusBadge from "../components/StatusBadge";

function OrderDetailsPage() {
  const { id } = useParams(); // the id from the address: /orders/:id
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load the order"));
  }, [id]);
  const handleDownload = async () => {
  setError("");
  setDownloading(true);
  try {
    // "blob" means a file, not JSON
    const res = await api.get(`/orders/${id}/invoice`, { responseType: "blob" });

    // Make a temporary link to the file, click it, then delete it
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${id}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  } catch {
    setError("Could not download the invoice");
  } finally {
    setDownloading(false);
  }
};

  return (
    <div className="orders-page">
      <Link to="/orders" className="back-link">← Back to my orders</Link>
      <h1>Order details</h1>

      {error && <p className="error-msg" role="alert">{error}</p>}
      {!order && !error && <p>Loading...</p>}

      {order && (
        <>
          <p>Order number: #{order._id.slice(-8).toUpperCase()}</p>
          <p>Date: {formatDate(order.createdAt)}</p>
          <p>Status: <StatusBadge status={order.status} /></p>
          <button type="button"className="invoice-button"disabled={downloading}onClick={handleDownload}>
                {downloading ? "Preparing..." : "Download invoice (PDF)"}
          </button>
            

          <section className="order-summary">
            <h2>Products</h2>
            <ul>
              {order.items.map((item) => (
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
              <span>{order.total} EGP</span>
            </p>
          </section>

          <section className="order-summary">
            <h2>Shipping address</h2>
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>
              {order.shippingAddress.address}, {order.shippingAddress.city}
            </p>
          </section>
        </>
      )}
    </div>
  );
}

export default OrderDetailsPage;