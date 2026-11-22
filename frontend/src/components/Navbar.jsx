
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const API_URL = import.meta.env.VITE_API_URL;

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

function Navbar() {
  const [search, setSearch] = useState("");
  const [customer, setCustomer] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { cartCount } = useCart();

  // Check customer login status
  useEffect(() => {
    const checkCustomer = async () => {
      try {
        const response = await fetch(
          `${API_URL}/auth/customer-status/`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (response.ok && data.authenticated) {
          setCustomer(data.customer);
        } else {
          setCustomer(null);
        }
      } catch (error) {
        console.error("Customer authentication error:", error);
        setCustomer(null);
      } finally {
        setAuthChecked(true);
      }
    };

    checkCustomer();
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  // Customer logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await fetch(`${API_URL}/auth/csrf/`, {
        method: "GET",
        credentials: "include"
      });

      const csrfToken = getCookie("csrftoken");

      const response = await fetch(
        `${API_URL}/auth/customer-logout/`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken || ""
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout failed");
      }

      setCustomer(null);
      alert("You have logged out successfully.");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      alert(error.message || "Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg novamart-navbar sticky-top">
      <div className="container">

        <Link className="navbar-brand novamart-logo" to="/">
          NovaMart<span>.</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#novamartNavbar"
          aria-controls="novamartNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="novamartNavbar">

          <ul className="navbar-nav mx-auto novamart-nav-links">

            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/shop">
                Shop
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/category/shoes">
                Shoes
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/wishlist">
                Wishlist
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/orders">
                My Orders
              </Link>
            </li>

          </ul>

          <form className="navbar-search" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />

            <button type="submit">
              <span>⌕</span> Search
            </button>
          </form>

          <div className="navbar-actions">

            {authChecked && (
              customer ? (
                <>
                  <Link to="/account" className="navbar-login">
                    Hi, {customer.fullName?.split(" ")[0] || "Customer"}
                  </Link>

                  <button
                    type="button"
                    className="navbar-login"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="navbar-login">
                    Login
                  </Link>

                  <Link to="/register" className="navbar-login">
                    Register
                  </Link>
                </>
              )
            )}

            <Link to="/cart" className="navbar-cart">
              <span>🛒 Cart</span>
              <span className="cart-count">
                {cartCount}
              </span>
            </Link>

          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
