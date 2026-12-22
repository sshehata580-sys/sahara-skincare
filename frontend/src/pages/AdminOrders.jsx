import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import StatusBadge from "../components/StatusBadge";
import formatDate from "../Utils/Format";

// Which status can come after each one (the server checks this too)
const nextStatuses = {
  pending: ["paid", "shipped", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const LIMIT = 10; // the same number as the backend

// "6b23edae3f8f5cb32d814114" -> "#2D814114"
const shortNumber = (id) => `#${id.slice(-8).toUpperCase()}`;

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);
const PrinterIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />
  </svg>
);

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchText, setSearchText] = useState(""); // what the admin types
  const [search, setSearch] = useState(""); // what we send, after a short wait
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [printingId, setPrintingId] = useState(null);

  // Wait until the admin stops typing, then search from page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Load the orders when the page or the search changes
  useEffect(() => {
    api
      .get("/orders", { params: { page, search } })
      .then((res) => {
        setOrders(res.data.orders);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
        setError("");
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load orders"))
      .finally(() => setLoading(false));
  }, [page, search]);

  const handleStatusChange = async (order, status) => {
    if (status === order.status) return;
    if (status === "cancelled" && !window.confirm("Cancel this order?")) return;
    setError("");
    try {
      const res = await api.patch(`/orders/${order._id}/status`, { status });
      setOrders(
        orders.map((o) => (o._id === order._id ? { ...o, status: res.data.status } : o))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not change the status");
    }
  };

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
      <Link to="/admin" className="back-link">← Back to dashboard</Link>

      <header className="categories-header">
        <h1>Orders Management</h1>
        <p>Follow every order and change its status</p>
      </header>

      {error && <p className="error-msg" role="alert">{error}</p>}

      <section className="cat-card cat-list orders-card" aria-labelledby="orders-title">
        <div className="cat-list-top">
          <h2 id="orders-title">Orders</h2>
          <div className="cat-search">
            <SearchIcon />
            <input
              type="search"
              aria-label="Search orders by number, name or email"
              placeholder="Search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="cat-note">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="cat-note">
            {search ? `No order matches "${search}".` : "No orders yet."}
          </p>
        ) : (
          <div className="table-box">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Change Status</th>
                  <th className="cat-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const choices = [order.status, ...nextStatuses[order.status]];
                  return (
                    <tr key={order._id}>
                      <td className="order-number">{shortNumber(order._id)}</td>
                      <td className="nowrap">{formatDate(order.createdAt)}</td>
                      <td>
                        <span className="customer-name">{order.user?.name || "Deleted user"}</span>
                        {order.user?.email && (
                          <span className="customer-email">{order.user.email}</span>
                        )}
                      </td>
                      <td className="nowrap">
                        {order.items.length} {order.items.length === 1 ? "product" : "products"}
                      </td>
                      <td className="nowrap">{order.total.toLocaleString("en-US")} EGP</td>
                      <td><StatusBadge status={order.status} /></td>
                      <td>
                        <select
                          className="status-select"
                          aria-label={`Change status of order ${shortNumber(order._id)}`}
                          value={order.status}
                          disabled={choices.length === 1}
                          onChange={(e) => handleStatusChange(order, e.target.value)}
                        >
                          {choices.map((status) => (
                            <option key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                          ))}
                        </select>
                      </td>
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
                  );
                })}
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

export default AdminOrders;
