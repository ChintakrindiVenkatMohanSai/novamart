
import React, { useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();

  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "Cash on Delivery"
  });

  const [placedOrder, setPlacedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shipping = cartTotal >= 999 || cartTotal === 0 ? 0 : 99;
  const finalTotal = cartTotal + shipping;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const API_URL = import.meta.env.VITE_API_URL;

      const response = await fetch(`${API_URL}/orders/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer,
          items: cartItems,
          paymentMethod: customer.paymentMethod
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          "Unable to place your order. Please try again."
        );
      }

      const order = data.order || data;

      setPlacedOrder(order);
      clearCart();

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Order confirmation screen
  if (placedOrder) {
    return (
      <>
        <Navbar />

        <section className="checkout-page">
          <div className="container">
            <div className="order-success">
              <div className="success-icon">✓</div>

              <span className="success-label">
                NOVAMART ORDER CONFIRMATION
              </span>

              <h1>Thank you for your order!</h1>

              <p>Your order has been placed successfully.</p>

              <div className="order-confirmation-details">
                <div>
                  <span>Order ID</span>
                  <strong>{placedOrder.orderId}</strong>
                </div>

                <div>
                  <span>Order Amount</span>
                  <strong>
                    ₹{Number(placedOrder.total).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{placedOrder.paymentMethod}</strong>
                </div>

                <div>
                  <span>Order Status</span>
                  <strong>{placedOrder.status}</strong>
                </div>
              </div>

              <p className="success-address">
                Delivery to: {placedOrder.customer.fullName},{" "}
                {placedOrder.customer.address},{" "}
                {placedOrder.customer.city},{" "}
                {placedOrder.customer.state} -{" "}
                {placedOrder.customer.pincode}
              </p>

              <Link to="/shop" className="btn btn-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="checkout-page">
        <div className="container">

          <div className="checkout-heading">
            <span>ALMOST THERE</span>
            <h1>Checkout</h1>
            <p>
              Complete your delivery information and place your order.
            </p>
          </div>

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>Add some products before proceeding to checkout.</p>

              <Link to="/shop" className="btn btn-primary">
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="row g-4">

              {/* Customer Delivery Form */}

              <div className="col-12 col-lg-7">
                <div className="checkout-form-card">

                  <h3>Delivery Information</h3>

                  <p className="checkout-subtitle">
                    Enter the details where you want your order delivered.
                  </p>

                  <form onSubmit={handlePlaceOrder}>

                    <div className="checkout-field">
                      <label htmlFor="fullName">Full Name *</label>

                      <input
                        id="fullName"
                        type="text"
                        name="fullName"
                        placeholder="Enter your full name"
                        value={customer.fullName}
                        onChange={handleChange}
                        required
                        maxLength={80}
                      />
                    </div>

                    <div className="row">
                      <div className="col-12 col-md-6">
                        <div className="checkout-field">
                          <label htmlFor="email">Email Address *</label>

                          <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="example@email.com"
                            value={customer.email}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="checkout-field">
                          <label htmlFor="phone">Phone Number *</label>

                          <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder="10-digit mobile number"
                            value={customer.phone}
                            onChange={handleChange}
                            pattern="[6-9][0-9]{9}"
                            title="Enter a valid 10-digit Indian mobile number"
                            maxLength={10}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="address">Full Address *</label>

                      <textarea
                        id="address"
                        name="address"
                        placeholder="House number, street, area..."
                        value={customer.address}
                        onChange={handleChange}
                        rows="3"
                        maxLength={300}
                        required
                      />
                    </div>

                    <div className="row">
                      <div className="col-12 col-md-6">
                        <div className="checkout-field">
                          <label htmlFor="city">City *</label>

                          <input
                            id="city"
                            type="text"
                            name="city"
                            placeholder="Enter city"
                            value={customer.city}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <div className="checkout-field">
                          <label htmlFor="state">State *</label>

                          <input
                            id="state"
                            type="text"
                            name="state"
                            placeholder="Enter state"
                            value={customer.state}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="pincode">PIN Code *</label>

                      <input
                        id="pincode"
                        type="text"
                        name="pincode"
                        placeholder="6-digit PIN code"
                        value={customer.pincode}
                        onChange={handleChange}
                        pattern="[0-9]{6}"
                        maxLength={6}
                        title="Enter a valid 6-digit PIN code"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="paymentMethod">
                        Payment Method
                      </label>

                      <select
                        id="paymentMethod"
                        name="paymentMethod"
                        value={customer.paymentMethod}
                        onChange={handleChange}
                      >
                        <option value="Cash on Delivery">
                          Cash on Delivery
                        </option>
                      </select>
                    </div>

                    {error && (
                      <p style={{ color: "red", marginBottom: "15px" }}>
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="btn btn-primary place-order-btn"
                      disabled={loading}
                    >
                      {loading
                        ? "Placing Order..."
                        : `Place Order · ₹${finalTotal.toLocaleString("en-IN")}`}
                    </button>

                    <p className="checkout-security">
                      🔒 Your order details are securely sent to NovaMart.
                    </p>

                  </form>
                </div>
              </div>

              {/* Order Summary */}

              <div className="col-12 col-lg-5">
                <div className="checkout-summary">

                  <h3>Your Order</h3>

                  {cartItems.map((item) => (
                    <div
                      className="checkout-product"
                      key={`${item.id}-${item.size || "default"}`}
                    >
                      <img src={item.image} alt={item.name} />

                      <div className="checkout-product-info">
                        <h5>{item.name}</h5>

                        {item.size && <p>Size: {item.size}</p>}

                        <p>Quantity: {item.quantity}</p>

                        <strong>
                          ₹
                          {(
                            Number(item.price) * item.quantity
                          ).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    </div>
                  ))}

                  <div className="checkout-total-row">
                    <span>Subtotal</span>
                    <strong>
                      ₹{cartTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div className="checkout-total-row">
                    <span>Shipping</span>
                    <strong>
                      {shipping === 0 ? "FREE" : `₹${shipping}`}
                    </strong>
                  </div>

                  <div className="checkout-grand-total">
                    <span>Total Amount</span>
                    <strong>
                      ₹{finalTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link to="/cart" className="edit-cart-link">
                    ← Edit Shopping Cart
                  </Link>

                </div>
              </div>

            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Checkout;
