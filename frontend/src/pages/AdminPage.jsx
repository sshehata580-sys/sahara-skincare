import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../api/api";

function AdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the numbers once, when the page opens
  useEffect(() => {
    api
      .get("/orders/stats")
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load the stats")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>

      <ul className="admin-links">
        <li><Link to="/admin/categories">Manage categories</Link></li>
        <li><Link to="/admin/products">Manage products</Link></li>
        <li><Link to="/admin/orders">Manage orders</Link></li>
      </ul>

      {loading && <p>Loading stats...</p>}
      {error && <p className="error-msg" role="alert">{error}</p>}

      {stats && (
        <>
          {/* The 3 number cards */}
          <div className="stat-cards">
            <div className="stat-card">
              <p>Total sales</p>
              <strong>{stats.totalSales.toLocaleString("en-US")} EGP</strong>
            </div>
            <div className="stat-card">
              <p>Orders</p>
              <strong>{stats.orderCount}</strong>
            </div>
            <div className="stat-card">
              <p>Waiting (pending)</p>
              <strong>{stats.pendingCount}</strong>
            </div>
          </div>
          <p className="stat-note">Cancelled orders are not counted.</p>

          <h2>Top-selling products</h2>

          {stats.topProducts.length === 0 ? (
            <p>No sales yet.</p>
          ) : (
            <>
              {/* The bar chart */}
              <div
                className="chart-box"
                role="img"
                aria-label="Bar chart of the top-selling products by quantity"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={stats.topProducts}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                           tick={{ fontSize: 12, fill: "var(--text-soft)" }}
                    />
                    <Tooltip />
                     <Bar dataKey="quantity" name="Sold" fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* The same numbers as a table */}
              <div className="table-box">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Sold</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topProducts.map((product) => (
                      <tr key={product._id}>
                        <td>{product.name}</td>
                        <td>{product.quantity}</td>
                        <td>{product.revenue.toLocaleString("en-US")} EGP</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPage;