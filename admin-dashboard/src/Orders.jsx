
import React, { useEffect, useMemo, useState } from "react";
import "./Orders.css";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled"
];

function getCookie(name) {
  const cookies = document.cookie.split(";");

  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");

    if (key === name) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/orders/`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Unable to load orders."
        );
      }

      const orderList = Array.isArray(data)
        ? data
        : data.orders || data.results || [];

      setOrders(orderList);

      const statuses = {};
      orderList.forEach((order) => {
        statuses[order.orderId] = order.status || "Pending";
      });

      setSelectedStatuses(statuses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId) => {
    const newStatus = selectedStatuses[orderId];

    if (!newStatus) return;

    try {
      setUpdatingOrder(orderId);
      setError("");

      const csrfToken = getCookie("csrftoken");

      const response = await fetch(
        `${API_URL}/orders/${encodeURIComponent(orderId)}/status/`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken || ""
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Unable to update order."
        );
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.orderId === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (order.orderId || "").toLowerCase().includes(searchText) ||
        (order.customer?.fullName || "").toLowerCase().includes(searchText) ||
        (order.customer?.email || "").toLowerCase().includes(searchText) ||
        (order.customer?.phone || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-IN");
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="orders-loading">
        <div className="orders-spinner"></div>
        <p>Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">

      <div className="orders-heading">
        <div>
          <span className="orders-eyebrow">SALES MANAGEMENT</span>
          <h2>Order Management</h2>
          <p>Track, review and manage all customer orders.</p>
        </div>

        <button
          className="refresh-orders-btn"
          onClick={fetchOrders}
        >
          <span>↻</span> Refresh Orders
        </button>
      </div>

      {error && (
        <div className="orders-error">
          <span>!</span> {error}
        </div>
      )}

      <div className="orders-stats">

        <div className="orders-stat-card">
          <div className="orders-stat-top">
            <span>Total Orders</span>
            <div className="orders-stat-icon total-icon">▤</div>
          </div>
          <h3>{orders.length}</h3>
          <p>All customer orders</p>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-top">
            <span>Pending Orders</span>
            <div className="orders-stat-icon pending-icon">◷</div>
          </div>
          <h3>{orders.filter(o => o.status === "Pending").length}</h3>
          <p>Awaiting processing</p>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-top">
            <span>Confirmed Orders</span>
            <div className="orders-stat-icon confirmed-icon">✓</div>
          </div>
          <h3>{orders.filter(o => o.status === "Confirmed").length}</h3>
          <p>Ready for fulfilment</p>
        </div>

        <div className="orders-stat-card">
          <div className="orders-stat-top">
            <span>Delivered Orders</span>
            <div className="orders-stat-icon delivered-icon">♧</div>
          </div>
          <h3>{orders.filter(o => o.status === "Delivered").length}</h3>
          <p>Successfully completed</p>
        </div>

      </div>

      <div className="orders-content">

        <div className="orders-content-heading">
          <div>
            <h3>All Orders</h3>
            <p>Manage customer purchases and order status.</p>
          </div>

          <span className="orders-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        <div className="orders-toolbar">

          <div className="orders-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search order ID, customer, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="orders-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

        </div>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <div className="orders-empty-icon">▤</div>
            <h3>No Orders Yet</h3>
            <p>New customer orders will appear here.</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <h3>No matching orders</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ORDER DETAILS</th>
                  <th>CUSTOMER</th>
                  <th>PRODUCTS</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>UPDATE STATUS</th>
                  <th>DATE</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => (
                  <tr key={order.orderId || order._id || index}>

                    <td>
                      <strong className="order-id">
                        {order.orderId || "N/A"}
                      </strong>
                      <small className="order-date-mobile">
                        {formatDate(order.createdAt)}
                      </small>
                    </td>

                    <td>
                      <div className="order-customer">
                        <strong>
                          {order.customer?.fullName || "N/A"}
                        </strong>
                        <small>{order.customer?.email || ""}</small>
                        <small>{order.customer?.phone || ""}</small>
                        <small>
                          {[order.customer?.city, order.customer?.state]
                            .filter(Boolean).join(", ")}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="order-products">
                        {(order.items || []).map((item, i) => (
                          <div key={i}>
                            {item.name || item.title || "Product"}
                            <span> × {item.quantity || 1}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td>
                      <strong className="order-amount">
                        {formatPrice(order.total)}
                      </strong>
                    </td>

                    <td>
                      <span className="payment-method">
                        {order.paymentMethod || "N/A"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`order-status status-${(
                          order.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="order-update">
                        <select
                          value={
                            selectedStatuses[order.orderId] ||
                            order.status ||
                            "Pending"
                          }
                          onChange={(e) =>
                            setSelectedStatuses((previous) => ({
                              ...previous,
                              [order.orderId]: e.target.value
                            }))
                          }
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <button
                          className="update-order-btn"
                          disabled={
                            updatingOrder === order.orderId ||
                            selectedStatuses[order.orderId] === order.status
                          }
                          onClick={() => updateOrderStatus(order.orderId)}
                        >
                          {updatingOrder === order.orderId
                            ? "Saving..."
                            : "Save"}
                        </button>
                      </div>
                    </td>

                    <td className="order-date">
                      {formatDate(order.createdAt)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}

      </div>
    </div>
  );
}

export default Orders;
