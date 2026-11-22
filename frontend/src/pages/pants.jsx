
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Pants() {
  const [pants, setPants] = useState([]);
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPants() {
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
              throw new Error("Failed to fetch products");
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

        const allProducts = results.flat();

        // Demo API does not provide a dedicated pants category.
        // Filter product names to show pants-related items only.
        const pantsProducts = allProducts.filter((product) =>
          /pants|trousers|jeans|leggings|joggers|shorts/i.test(
            product.title
          )
        );

        setPants(pantsProducts);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load pants. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPants();

    return () => controller.abort();
  }, []);

  const filteredPants = useMemo(() => {
    let result = [...pants];

    if (search.trim()) {
      result = result.filter((product) =>
        `${product.title} ${product.brand || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (gender !== "all") {
      result = result.filter(
        (product) => product.gender.toLowerCase() === gender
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
  }, [pants, search, gender, sort]);

  const handleAddToCart = (product) => {
    addToCart?.(product);
  };

  return (
    <>
      <Navbar />

      <section className="shoes-hero pants-hero">
        <div className="container">
          <span className="shoes-hero-badge">
            NEW COLLECTION
          </span>

          <h1>Pants Collection</h1>

          <p>
            Find your perfect fit with stylish pants,
            jeans and trousers for every occasion.
          </p>

          <a href="#pants-products" className="shoes-hero-btn">
            Explore Collection
          </a>
        </div>
      </section>

      <main className="container shoes-page" id="pants-products">
        <div className="shoes-heading">
          <div>
            <h2>Shop Pants</h2>
            <p>Discover comfortable and stylish bottoms.</p>
          </div>

          <span className="shoes-product-count">
            {filteredPants.length} Products
          </span>
        </div>

        <div className="shoes-filters">
          <input
            type="search"
            className="form-control shoes-search"
            placeholder="Search pants, jeans, trousers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-select"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="all">All Pants</option>
            <option value="men">Men's Pants</option>
            <option value="women">Women's Pants</option>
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
            <div className="spinner-border text-primary"></div>
            <p>Loading pants collection...</p>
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
            {filteredPants.length > 0 ? (
              <div className="row g-4">
                {filteredPants.map((product) => (
                  <div
                    className="col-12 col-sm-6 col-lg-4 col-xl-3"
                    key={product.id}
                  >
                    <div className="shoes-product-card h-100">
                      <Link
                        to={`/product/${product.id}`}
                        state={{ product }}
                        className="shoes-image-link"
                      >
                        <div className="shoes-image-wrapper">
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/600x600?text=Pants";
                            }}
                          />

                          <span className="shoes-gender-badge">
                            {product.gender}
                          </span>
                        </div>
                      </Link>

                      <div className="shoes-product-info">
                        <span className="shoes-brand">
                          {product.brand || "NovaMart"}
                        </span>

                        <h5>{product.title}</h5>

                        <div className="shoes-rating">
                          ⭐ {product.rating?.toFixed(1) || "New"}
                        </div>

                        <h4 className="shoes-price">
                          ₹{product.price.toLocaleString("en-IN")}
                        </h4>

                        <div className="shoes-card-buttons">
                          <Link
                            to={`/product/${product.id}`}
                            state={{ product }}
                            className="shoes-view-btn"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            className="shoes-cart-btn"
                            onClick={() => handleAddToCart(product)}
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
                <h3>No Pants Found</h3>
                <p>
                  No matching pants are available in the current
                  demo product data.
                </p>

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

export default Pants;
