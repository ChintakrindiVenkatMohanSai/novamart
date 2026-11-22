
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Shirts() {
  const [shirts, setShirts] = useState([]);
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function fetchShirts() {
      try {
        setLoading(true);
        setError("");

        const categories = [
          { category: "mens-shirts", gender: "Men" },
          { category: "womens-dresses", gender: "Women" }
        ];

        const results = await Promise.all(
          categories.map(async (item) => {
            const response = await fetch(
              `https://dummyjson.com/products/category/${item.category}`,
              { signal: controller.signal }
            );

            if (!response.ok) {
              throw new Error("Unable to load shirts.");
            }

            const data = await response.json();

            return (data.products || []).map((product) => ({
              ...product,
              gender: item.gender,
              name: product.title,
              image: product.thumbnail,
              price: Math.round(product.price * 85)
            }));
          })
        );

        setShirts(results.flat());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchShirts();

    return () => controller.abort();
  }, []);

  const filteredShirts = useMemo(() => {
    let result = [...shirts];

    if (search.trim()) {
      result = result.filter((shirt) =>
        `${shirt.title} ${shirt.brand || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (gender !== "all") {
      result = result.filter(
        (shirt) => shirt.gender.toLowerCase() === gender
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [shirts, search, gender, sort]);

  const handleAddToCart = (shirt) => {
    addToCart?.(shirt);
  };

  return (
    <>
      <Navbar />

      <section className="shoes-hero shirts-hero">
        <div className="container">
          <span className="shoes-hero-badge">NEW COLLECTION</span>
          <h1>Shirts Collection</h1>
          <p>
            Discover stylish shirts for every occasion.
            Find your perfect look at NovaMart.
          </p>
          <a href="#shirts-products" className="shoes-hero-btn">
            Explore Shirts
          </a>
        </div>
      </section>

      <main className="container shoes-page" id="shirts-products">
        <div className="shoes-heading">
          <div>
            <h2>Shop Shirts</h2>
            <p>Explore our latest shirt collection.</p>
          </div>

          <span className="shoes-product-count">
            {filteredShirts.length} Products
          </span>
        </div>

        <div className="shoes-filters">
          <input
            type="search"
            className="form-control shoes-search"
            placeholder="Search shirts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-select"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="all">All Shirts</option>
            <option value="men">Men's Shirts</option>
            <option value="women">Women's Collection</option>
          </select>

          <select
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Sort By</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading && (
          <div className="shoes-loading">
            <div className="spinner-border text-primary" />
            <p>Loading shirts...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
            <button
              className="btn btn-outline-danger ms-3"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredShirts.length > 0 ? (
              <div className="row g-4">
                {filteredShirts.map((shirt) => (
                  <div
                    className="col-12 col-sm-6 col-lg-4 col-xl-3"
                    key={shirt.id}
                  >
                    <div className="shoes-product-card h-100">
                      <Link
                        to={`/product/${shirt.id}`}
                        state={{ product: shirt }}
                        className="shoes-image-link"
                      >
                        <div className="shoes-image-wrapper">
                          <img
                            src={shirt.thumbnail}
                            alt={shirt.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/600x600?text=Shirt";
                            }}
                          />

                          <span className="shoes-gender-badge">
                            {shirt.gender}
                          </span>
                        </div>
                      </Link>

                      <div className="shoes-product-info">
                        <span className="shoes-brand">
                          {shirt.brand || "NovaMart"}
                        </span>

                        <h5>{shirt.title}</h5>

                        <div className="shoes-rating">
                          ⭐ {shirt.rating?.toFixed(1) || "New"}
                        </div>

                        <h4 className="shoes-price">
                          ₹{shirt.price.toLocaleString("en-IN")}
                        </h4>

                        <div className="shoes-card-buttons">
                          <Link
                            to={`/product/${shirt.id}`}
                            state={{ product: shirt }}
                            className="shoes-view-btn"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            className="shoes-cart-btn"
                            onClick={() => handleAddToCart(shirt)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="shoes-empty">
                <h3>No Shirts Found</h3>
                <p>Try another search or filter.</p>

                <button
                  className="shoes-reset-btn"
                  onClick={() => {
                    setSearch("");
                    setGender("all");
                    setSort("default");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Shirts;
