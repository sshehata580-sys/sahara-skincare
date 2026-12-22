import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import StatusBadge from "../components/StatusBadge";
import formatDate from "../Utils/Format";

const LIMIT = 5; // the same number as the backend (getMyOrders)

// "6b23edae3f8f5cb32d814114" -> "#2D814114"
const shortNumber = (id) => `#${id.slice(-8).toUpperCase()}`;

const PrinterIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />
  </svg>
);

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [printingId, setPrintingId] = useState(null);

  // Load my orders again every time the page number changes
  useEffect(() => {
    api
      .get("/orders/mine", { params: { page } })
      .then((res) => {
        setOrders(res.data.orders);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
        setError("");
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load your orders"))
      .finally(() => setLoading(false));
  }, [page]);

  // The printer button downloads the PDF invoice of one order
  const handlePrint = async (order) => {
    setError("");
    setPrintingId(order._id);
    try {
      const res = await api.get(`/orders/${order._id}/invoice`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-${order._id.slice(-8).toUpperCase()}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download the invoice");
    } finally {
      setPrintingId(null);
    }
  };

  const goToPage = (newPage) => {
    setLoading(true);
    setPage(newPage);
  };

  const first = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const last = Math.min(page * LIMIT, total);

  return (
    <div className="orders-admin-page">
      <header className="categories-header">
        <h1>My Orders</h1>
        <p>Follow your orders and download their invoices</p>
      </header>

      {error && <p className="error-msg" role="alert">{error}</p>}

      <section className="cat-card cat-list orders-card" aria-labelledby="orders-title">
        <div className="cat-list-top">
          <h2 id="orders-title">Orders</h2>
        </div>

        {loading ? (
          <p className="cat-note">Loading...</p>
        ) : orders.length === 0 ? (
          <div className="cat-note">
            <p className="orders-empty">You have no orders yet.</p>
            <Link to="/shop" className="button-main">Go to the shop</Link>
          </div>
        ) : (
          <div className="table-box">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th className="cat-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="order-number">{shortNumber(order._id)}</td>
                    <td className="nowrap">{formatDate(order.createdAt)}</td>
                    <td className="nowrap">
                      {order.items.length} {order.items.length === 1 ? "product" : "products"}
                    </td>
                    <td className="nowrap">{order.total.toLocaleString("en-US")} EGP</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td className="cat-actions">
                      <Link to={`/orders/${order._id}`} className="details-link">
                        View Details
                      </Link>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Download the invoice of order ${shortNumber(order._id)}`}
                        disabled={printingId === order._id}
                        onClick={() => handlePrint(order)}
                      >
                        <PrinterIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && total > 0 && (
          <div className="orders-footer">
            <p>Showing {first}-{last} of {total} orders</p>
            <div className="orders-pages">
              <button
                type="button"
                className="page-button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="page-button"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default OrdersPage;
