
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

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
  const [cancellingId, setCancellingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  // Load orders from Django and MongoDB
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/customer/orders/`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load your orders."
        );
      }

      setOrders(
        Array.isArray(data.orders) ? data.orders : []
      );

    } catch (err) {
      console.error("Orders loading error:", err);
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  // Cancel customer order
  const handleCancel = async (order) => {
    const orderId = order.orderId || order._id;

    if (!orderId) {
      setActionError("Order ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${orderId}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(orderId);
      setActionError("");
      setActionMessage("");

      // Get CSRF cookie from Django
      const csrfResponse = await fetch(
        `${API_URL}/auth/csrf/`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      );

      if (!csrfResponse.ok) {
        throw new Error("Unable to initialize security verification.");
      }

      const csrfToken = getCookie("csrftoken");

      if (!csrfToken) {
        throw new Error(
          "Security token not found. Please refresh the page and try again."
        );
      }

      // Send cancellation request
      const response = await fetch(
        `${API_URL}/customer/orders/${encodeURIComponent(orderId)}/cancel/`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken
          },
          body: JSON.stringify({})
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to cancel this order."
        );
      }

      // Update order status immediately
      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          (item.orderId || item._id) === orderId
            ? { ...item, status: "Cancelled" }
            : item
        )
      );

      setActionMessage(
        data.message || "Your order has been cancelled successfully."
      );

    } catch (err) {
      console.error("Order cancellation error:", err);
      setActionError(
        err.message || "Something went wrong while cancelling the order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Format price
  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Map backend order statuses to tracking stages
  const trackingStages = [
    "Order Placed",
    "Confirmed",
    "Shipped",
    "Delivered"
  ];

  const getTrackingStage = (status) => {
    const statusMap = {
      Pending: "Order Placed",
      Confirmed: "Confirmed",
      Shipped: "Shipped",
      Delivered: "Delivered"
    };

    return statusMap[status] || status;
  };

  // Render tracking timeline
  const renderTracking = (status) => {
    const currentStatus = getTrackingStage(status);
    const currentStage = trackingStages.indexOf(currentStatus);
    const activeStage = Math.max(currentStage, 0);

    return (
      <div className="order-tracking">
        <h6>Track Your Order</h6>

        <div className="tracking-steps">
          {trackingStages.map((stage, index) => (
            <div
              className={`tracking-step ${
                index <= activeStage ? "completed" : ""
              }`}
              key={stage}
            >
              <div className="tracking-circle">
                {index < activeStage ? "✓" : index + 1}
              </div>

              <span>{stage}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Status badge class
  const getStatusClass = (status) => {
    if (status === "Cancelled") return "cancelled-status";
    if (status === "Delivered") return "delivered-status";
    if (status === "Shipped") return "shipped-status";
    if (status === "Confirmed") return "delivered-status";

    return "";
  };

  return (
    <>
      <Navbar />

      <main className="orders-page">
        <div className="container">

          {/* Page Heading */}
          <div className="orders-heading">
            <span>YOUR SHOPPING HISTORY</span>

            <h1>My Orders</h1>

            <p>
              View your purchases, track deliveries and manage orders.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="orders-empty">
              <h3>Loading your orders...</h3>
              <p>Please wait while we retrieve your purchases.</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="orders-empty">
              <h2>Unable to load orders</h2>
              <p>{error}</p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={loadOrders}
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Order Count */}
              <div className="orders-count">
                <div>
                  <h3>{orders.length}</h3>
                  <p>Total Orders</p>
                </div>

                <div className="orders-icon">📦</div>
              </div>

              {/* Cancellation Success */}
              {actionMessage && (
                <div className="orders-message">
                  {actionMessage}
                </div>
              )}

              {/* Cancellation Error */}
              {actionError && (
                <div className="orders-error">
                  {actionError}
                </div>
              )}

              {/* Empty Orders */}
              {orders.length === 0 ? (
                <div className="orders-empty">
                  <div className="orders-empty-icon">🛍️</div>

                  <h2>No orders yet!</h2>

                  <p>
                    You haven't placed any orders.
                    Start shopping and your orders will appear here.
                  </p>

                  <Link to="/shop" className="btn btn-primary">
                    Start Shopping
                  </Link>
                </div>
              ) : (

                /* Orders List */
                <div className="orders-list">

                  {orders.map((order) => {
                    const status = order.status || "Pending";
                    const isCancelled = status === "Cancelled";
                    const canCancel =
                      status === "Pending" || status === "Confirmed";

                    const orderId = order.orderId || order._id;

                    return (
                      <article
                        className={`order-card ${
                          isCancelled ? "cancelled-order" : ""
                        }`}
                        key={order._id || order.orderId}
                      >

                        {/* Order Header */}
                        <div className="order-card-header">

                          <div>
                            <span className="order-label">
                              ORDER ID
                            </span>

                            <h5>{order.orderId || order._id}</h5>
                          </div>

                          <div
                            className={`order-status ${getStatusClass(status)}`}
                          >
                            <span className="status-dot"></span>
                            {status}
                          </div>

                        </div>

                        {/* Order Information */}
                        <div className="order-meta">

                          <div>
                            <span>Order Date</span>
                            <strong>
                              {formatDate(order.createdAt)}
                            </strong>
                          </div>

                          <div>
                            <span>Payment Method</span>
                            <strong>
                              {order.paymentMethod || "Not specified"}
                            </strong>
                          </div>

                          <div>
                            <span>Total Amount</span>
                            <strong className="order-total">
                              {formatPrice(order.total)}
                            </strong>
                          </div>

                        </div>

                        {/* Products */}
                        <div className="ordered-products">
                          <h6>Products Ordered</h6>

                          {(order.items || []).map((item, index) => (
                            <div
                              className="ordered-product"
                              key={`${item.productId || item.name}-${index}`}
                            >

                              <img
                                src={
                                  item.image ||
                                  "https://placehold.co/100x100?text=Product"
                                }
                                alt={item.name || "Product"}
                              />

                              <div className="ordered-product-info">
                                <h6>{item.name || "Product"}</h6>

                                {item.size && (
                                  <p>Size: {item.size}</p>
                                )}

                                <p>
                                  Quantity: {item.quantity || 1}
                                </p>
                              </div>

                              <strong>
                                {formatPrice(
                                  Number(item.price || 0) *
                                  Number(item.quantity || 1)
                                )}
                              </strong>

                            </div>
                          ))}
                        </div>

                        {/* Order Tracking */}
                        {!isCancelled && renderTracking(status)}

                        {/* Cancelled Message */}
                        {isCancelled && (
                          <p className="cancelled-message">
                            This order has been cancelled.
                          </p>
                        )}

                        {/* Delivery Information */}
                        <div className="order-delivery">
                          <h6>Delivery Address</h6>

                          <p>
                            {order.customer?.fullName}
                            <br />
                            {order.customer?.address}
                            <br />
                            {order.customer?.city},{" "}
                            {order.customer?.state} -{" "}
                            {order.customer?.pincode}
                            <br />
                            Phone: {order.customer?.phone}
                          </p>
                        </div>

                        {/* Order Footer */}
                        <div className="order-card-footer">

                          <span>
                            Shipping:{" "}
                            {Number(order.shipping || 0) === 0
                              ? "FREE"
                              : formatPrice(order.shipping)}
                          </span>

                          <div className="order-actions">

                            <Link to="/shop">
                              Continue Shopping →
                            </Link>

                            {canCancel && (
                              <button
                                type="button"
                                className="btn btn-danger"
                                disabled={cancellingId === orderId}
                                onClick={() => handleCancel(order)}
                              >
                                {cancellingId === orderId
                                  ? "Cancelling..."
                                  : "Cancel Order"}
                              </button>
                            )}

                          </div>

                        </div>

                      </article>
                    );
                  })}

                </div>
              )}
            </>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Orders;
