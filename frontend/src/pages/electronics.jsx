
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Electronics() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function fetchElectronics() {
      try {
        setLoading(true);
        setError("");

        const categories = [
          "smartphones",
          "laptops",
          "tablets",
          "mobile-accessories"
        ];

        const results = await Promise.all(
          categories.map(async (item) => {
            const response = await fetch(
              `https://dummyjson.com/products/category/${item}`,
              { signal: controller.signal }
            );

            if (!response.ok) {
              throw new Error(`Unable to load ${item}`);
            }

            const data = await response.json();

            return (data.products || []).map((product) => ({
              ...product,
              name: product.title,
              image: product.thumbnail,
              category: item,
              price: Math.round(product.price * 85)
            }));
          })
        );

        setProducts(results.flat());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load electronics. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchElectronics();

    return () => controller.abort();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      result = result.filter((product) =>
        `${product.title} ${product.brand || ""} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (category !== "all") {
      result = result.filter(
        (product) => product.category === category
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
  }, [products, search, category, sort]);

  const handleAddToCart = (product) => {
    addToCart?.(product);
  };

  const formatCategory = (value) => {
    return value
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <>
      <Navbar />

      <section className="shoes-hero electronics-hero">
        <div className="container">
          <span className="shoes-hero-badge">
            TECHNOLOGY COLLECTION
          </span>

          <h1>Electronics Store</h1>

          <p>
            Discover the latest smartphones, laptops,
            tablets and electronic accessories at NovaMart.
          </p>

          <a href="#electronics-products" className="shoes-hero-btn">
            Explore Electronics
          </a>
        </div>
      </section>

      <main
        className="container shoes-page electronics-page"
        id="electronics-products"
      >
        <div className="shoes-heading">
          <div>
            <h2>Shop Electronics</h2>
            <p>Upgrade your technology with NovaMart.</p>
          </div>

          <span className="shoes-product-count">
            {filteredProducts.length} Products
          </span>
        </div>

        <div className="shoes-filters electronics-filters">
          <input
            type="search"
            className="form-control shoes-search"
            placeholder="Search phones, laptops, tablets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All Electronics</option>
            <option value="smartphones">Smartphones</option>
            <option value="laptops">Laptops</option>
            <option value="tablets">Tablets</option>
            <option value="mobile-accessories">
              Mobile Accessories
            </option>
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
            <p>Loading electronics...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}

            <button
              type="button"
              className="btn btn-outline-danger ms-3"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredProducts.length > 0 ? (
              <div className="row g-4">
                {filteredProducts.map((product) => (
                  <div
                    className="col-12 col-sm-6 col-lg-4 col-xl-3"
                    key={product.id}
                  >
                    <div className="shoes-product-card electronics-card h-100">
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
                                "https://placehold.co/600x600?text=Electronics";
                            }}
                          />

                          <span className="electronics-category-badge">
                            {formatCategory(product.category)}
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
                <h3>No Products Found</h3>
                <p>
                  Try another search or select a different category.
                </p>

                <button
                  type="button"
                  className="shoes-reset-btn"
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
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

export default Electronics;
