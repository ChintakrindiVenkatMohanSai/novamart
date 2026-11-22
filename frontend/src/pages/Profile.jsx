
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

  return "";
}

function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/auth/customer-status/`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.authenticated) {
        throw new Error(
          data.error || "Please log in to view your profile."
        );
      }

      setProfile({
        fullName: data.customer?.fullName || "",
        email: data.customer?.email || "",
        mobile: data.customer?.mobile || "",
        address: data.customer?.address || "",
        city: data.customer?.city || "",
        state: data.customer?.state || "",
        pincode: data.customer?.pincode || ""
      });
    } catch (err) {
      console.error("Profile loading error:", err);
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !profile.fullName.trim() ||
      !profile.email.trim() ||
      !profile.mobile.trim()
    ) {
      setError("Please fill in your name, email and mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(profile.mobile.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (
      profile.pincode.trim() &&
      !/^\d{6}$/.test(profile.pincode.trim())
    ) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setSaving(true);

      const csrfResponse = await fetch(
        `${API_URL}/auth/csrf/`,
        {
          method: "GET",
          credentials: "include"
        }
      );

      if (!csrfResponse.ok) {
        throw new Error("Unable to verify your session. Please try again.");
      }

      const csrfToken = getCookie("csrftoken");

      if (!csrfToken) {
        throw new Error("Security token missing. Please refresh and try again.");
      }

      const response = await fetch(
        `${API_URL}/auth/customer-profile-update/`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken,
            Accept: "application/json"
          },
          body: JSON.stringify({
            fullName: profile.fullName.trim(),
            email: profile.email.trim(),
            mobile: profile.mobile.trim(),
            address: profile.address.trim(),
            city: profile.city.trim(),
            state: profile.state.trim(),
            pincode: profile.pincode.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update your profile."
        );
      }

      setProfile((previous) => ({
        ...previous,
        ...data.customer
      }));

      setIsEditing(false);
      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setMessage("");
    setError("");
    await loadProfile();
  };

  return (
    <>
      <Navbar />

      <section className="profile-header">
        <div className="container">
          <h1>My Profile</h1>
          <p>Manage your NovaMart account information.</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">

          {loading ? (
            <div className="alert alert-info">
              Loading your profile...
            </div>
          ) : error && !profile.fullName ? (
            <div className="alert alert-danger">
              {error}
              <div className="mt-3">
                <button
                  className="btn btn-primary"
                  onClick={loadProfile}
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : (
            <div className="row g-4">

              <div className="col-lg-4">
                <div className="profile-sidebar">
                  <div className="profile-avatar">👤</div>

                  <h4>{profile.fullName}</h4>
                  <p>{profile.email}</p>

                  <hr />

                  <Link to="/profile" className="profile-menu active">
                    👤 My Profile
                  </Link>

                  <Link to="/orders" className="profile-menu">
                    📦 My Orders
                  </Link>

                  <Link to="/wishlist" className="profile-menu">
                    ❤️ My Wishlist
                  </Link>

                  <Link to="/cart" className="profile-menu">
                    🛒 My Cart
                  </Link>
                </div>
              </div>

              <div className="col-lg-8">
                <div className="profile-details">

                  <div className="profile-title-row">
                    <div>
                      <h3>Personal Information</h3>
                      <p>View your account details.</p>
                    </div>

                    {!isEditing && (
                      <button
                        className="btn btn-outline-primary"
                        onClick={() => {
                          setIsEditing(true);
                          setMessage("");
                          setError("");
                        }}
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSave}>
                    <div className="row">

                      <div className="col-md-6 mb-3">
                        <label className="form-label">Full Name</label>
                        <input
                          type="text"
                          name="fullName"
                          className="form-control"
                          value={profile.fullName}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          className="form-control"
                          value={profile.email}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label">Mobile Number</label>
                        <input
                          type="tel"
                          name="mobile"
                          maxLength="10"
                          className="form-control"
                          value={profile.mobile}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label">PIN Code</label>
                        <input
                          type="text"
                          name="pincode"
                          maxLength="6"
                          className="form-control"
                          value={profile.pincode}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-12 mb-3">
                        <label className="form-label">Delivery Address</label>
                        <textarea
                          name="address"
                          className="form-control"
                          rows="3"
                          value={profile.address}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label">City</label>
                        <input
                          type="text"
                          name="city"
                          className="form-control"
                          value={profile.city}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label className="form-label">State</label>
                        <input
                          type="text"
                          name="state"
                          className="form-control"
                          value={profile.state}
                          onChange={handleChange}
                          disabled={!isEditing || saving}
                        />
                      </div>

                    </div>

                    {message && (
                      <div className="alert alert-success">
                        {message}
                      </div>
                    )}

                    {error && (
                      <div className="alert alert-danger">
                        {error}
                      </div>
                    )}

                    {isEditing && (
                      <div className="profile-actions">

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={saving}
                        >
                          {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={handleCancel}
                          disabled={saving}
                        >
                          Cancel
                        </button>

                      </div>
                    )}
                  </form>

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

export default Profile;
