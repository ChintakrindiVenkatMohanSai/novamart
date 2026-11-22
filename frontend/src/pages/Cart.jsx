
import React from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
    clearCart
  } = useCart();

  const shipping = cartTotal >= 999 || cartTotal === 0 ? 0 : 99;
  const finalTotal = cartTotal + shipping;

  return (
    <>
      <Navbar />

      <section className="cart-page">
        <div className="container">

          {/* Heading */}
          <div className="cart-heading">
            <span>YOUR SHOPPING</span>
            <h1>Shopping Cart</h1>
            <p>
              You have {cartCount} item(s) in your shopping cart.
            </p>
          </div>

          {cartItems.length === 0 ? (
            /* Empty Cart */
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h2>Your cart is empty!</h2>
              <p>
                Looks like you haven't added anything to your cart yet.
              </p>

              <Link to="/shop" className="btn btn-primary">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="row g-4">

              {/* Cart Products */}
              <div className="col-12 col-lg-8">
                <div className="cart-products">

                  <div className="cart-products-heading">
                    <h4>Cart Items ({cartCount})</h4>

                    <button
                      type="button"
                      className="clear-cart-btn"
                      onClick={() => {
                        if (window.confirm("Clear your entire cart?")) {
                          clearCart();
                        }
                      }}
                    >
                      Clear Cart
                    </button>
                  </div>

                  {cartItems.map((item) => (
                    <div
                      className="cart-item"
                      key={`${item.id}-${item.size || "default"}`}
                    >

                      {/* Product Image */}
                      <Link to={`/product/${item.id}`}>
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-item-image"
                        />
                      </Link>

                      {/* Product Details */}
                      <div className="cart-item-details">
                        <h5>{item.name}</h5>

                        <p className="cart-item-brand">
                          {item.brand || "NovaMart"}
                        </p>

                        {item.size && (
                          <p className="cart-item-size">
                            Size: {item.size}
                          </p>
                        )}

                        <strong>
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </strong>

                        {/* Quantity */}
                        <div className="cart-quantity">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size || null,
                                item.quantity - 1
                              )
                            }
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size || null,
                                item.quantity + 1
                              )
                            }
                          >
                            +
                          </button>
                        </div>

                        <p className="cart-item-subtotal">
                          Subtotal: ₹
                          {(
                            Number(item.price) * item.quantity
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        className="remove-cart-item"
                        onClick={() =>
                          removeFromCart(item.id, item.size || null)
                        }
                        aria-label={`Remove ${item.name}`}
                        title="Remove product"
                      >
                        ✕
                      </button>

                    </div>
                  ))}

                </div>

                <Link to="/shop" className="continue-shopping">
                  ← Continue Shopping
                </Link>
              </div>

              {/* Order Summary */}
              <div className="col-12 col-lg-4">
                <div className="cart-summary">

                  <h3>Order Summary</h3>

                  <div className="summary-row">
                    <span>Items ({cartCount})</span>
                    <span>
                      ₹{cartTotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="summary-row">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0
                        ? "FREE"
                        : `₹${shipping}`}
                    </span>
                  </div>

                  {shipping === 0 && (
                    <p className="free-shipping-note">
                      ✓ Free shipping applied!
                    </p>
                  )}

                  <div className="summary-divider"></div>

                  <div className="summary-total">
                    <span>Total Amount</span>
                    <strong>
                      ₹{finalTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link
                    to="/checkout"
                    className="btn btn-primary checkout-btn"
                  >
                    Proceed to Checkout →
                  </Link>

                  <div className="cart-security">
                    🔒 Secure checkout
                  </div>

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

export default Cart;
