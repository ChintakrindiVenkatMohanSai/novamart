
import React from "react";

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4">

          <div className="col-12 col-md-6 col-lg-4">
            <h3 className="footer-logo">NovaMart</h3>

            <p>
              Your one-stop online shopping destination.
              Discover quality products at amazing prices.
            </p>

            <div className="footer-social">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">YouTube</a>
            </div>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h5>Shopping</h5>
            <ul>
              <li><a href="#products">All Products</a></li>
              <li><a href="#categories">Categories</a></li>
              <li><a href="#products">New Arrivals</a></li>
              <li><a href="#products">Best Sellers</a></li>
            </ul>
          </div>

          <div className="col-6 col-md-3 col-lg-3">
            <h5>Customer Support</h5>
            <ul>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="#faq">FAQs</a></li>
              <li><a href="#shipping">Shipping Policy</a></li>
              <li><a href="#returns">Return Policy</a></li>
            </ul>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <h5>My Account</h5>
            <ul>
              <li><a href="#login">Login</a></li>
              <li><a href="#register">Register</a></li>
              <li><a href="#orders">My Orders</a></li>
              <li><a href="#wishlist">My Wishlist</a></li>
            </ul>
          </div>

        </div>

        <hr className="footer-divider" />

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} NovaMart. All rights reserved.
          </p>
          <p>Made with ❤️ for better shopping.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
