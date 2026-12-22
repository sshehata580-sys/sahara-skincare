import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Pagination from "../components/Pagination";
import formatDate from "../Utils/Format";
import StatusBadge from "../components/StatusBadge";

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the orders again every time the page number changes
  useEffect(() => {
    api
      .get("/orders/mine", { params: { page } })
      .then((res) => {
        setOrders(res.data.orders);
        setTotalPages(res.data.totalPages);
        setError("");
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load your orders"))
      .finally(() => setLoading(false));
  }, [page]);

  const handlePageChange = (newPage) => {
    setLoading(true);
    setPage(newPage);
  };

  return (
    <div className="orders-page">
      <h1>My orders</h1>

      {error && <p className="error-msg" role="alert">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : error ? null : orders.length === 0 ? (
        <p>
          You have no orders yet. <Link to="/shop">Go to the shop</Link>
        </p>
      ) : (
        <>
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order._id}>
                <span>{formatDate(order.createdAt)}</span>
                <span>Products: {order.items.length}</span>
                <strong>{order.total} EGP</strong>
                <StatusBadge status={order.status} />
                <Link to={`/orders/${order._id}`}>View details</Link>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
}

export default OrdersPage;