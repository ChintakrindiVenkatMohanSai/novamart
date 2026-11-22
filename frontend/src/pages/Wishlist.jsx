
import React, { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function Wishlist() {
  const [wishlist, setWishlist] = useState([
    {
      id: 1,
      name: "Wireless Headphones",
      price: 1499,
      emoji: "🎧",
      description: "Premium wireless sound experience.",
    },
    {
      id: 2,
      name: "Smart Watch",
      price: 1999,
      emoji: "⌚",
      description: "Smart features for everyday life.",
    },
    {
      id: 3,
      name: "Running Shoes",
      price: 2499,
      emoji: "👟",
      description: "Comfortable everyday footwear.",
    },
  ]);

  const removeFromWishlist = (id) => {
    setWishlist((items) =>
      items.filter((item) => item.id !== id)
    );
  };

  const addToCart = (product) => {
    alert(`${product.name} added to cart!`);
  };

  return (
    <>
      <Navbar />

      <section className="wishlist-header">
        <div className="container">
          <h1>My Wishlist ❤️</h1>
          <p>Your favourite products in one place.</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">

          <div className="section-heading">
            <h2>Saved Products</h2>
            <p>{wishlist.length} products in your wishlist</p>
          </div>

          {wishlist.length === 0 ? (
            <div className="empty-wishlist">
              <div>💔</div>
              <h3>Your wishlist is empty</h3>
              <p>Save your favourite products to find them easily.</p>
              <a href="/shop" className="btn btn-primary">
                Explore Products
              </a>
            </div>
          ) : (
            <div className="row g-4">
              {wishlist.map((product) => (
                <div
                  className="col-12 col-sm-6 col-lg-4"
                  key={product.id}
                >
                  <div className="wishlist-card">

                    <div className="wishlist-image">
                      {product.emoji}
                    </div>

                    <div className="wishlist-info">
                      <h5>{product.name}</h5>

                      <p>{product.description}</p>

                      <h4>
                        ₹{product.price.toLocaleString("en-IN")}
                      </h4>

                      <button
                        className="btn btn-primary w-100 mb-2"
                        onClick={() => addToCart(product)}
                      >
                        Add to Cart
                      </button>

                      <button
                        className="btn btn-outline-danger w-100"
                        onClick={() => removeFromWishlist(product.id)}
                      >
                        Remove from Wishlist
                      </button>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      <Footer />
    </>
  );
}

export default Wishlist;
