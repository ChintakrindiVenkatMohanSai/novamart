
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { useCart } from "../context/CartContext.jsx";
import shoes from "../data/shoes.js";

const categoryCards = [
  {
    name: "Shoes",
    category: "shoes",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    description: "Discover stylish footwear"
  },
  {
    name: "Beauty",
    category: "beauty",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
    description: "Beauty and skincare products"
  },
  {
    name: "Fragrances",
    category: "fragrances",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=700",
    description: "Explore amazing fragrances"
  },
  {
    name: "Furniture",
    category: "furniture",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",
    description: "Make your home beautiful"
  },
  {
    name: "Groceries",
    category: "groceries",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700",
    description: "Everyday grocery essentials"
  },
  {
    name: "Laptops",
    category: "laptops",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700",
    description: "Powerful laptops and technology"
  },
  {
    name: "Smartphones",
    category: "smartphones",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
    description: "Explore the latest phones"
  }
];

function Shop() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load products from DummyJSON.
  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://dummyjson.com/products?limit=100"
        );

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const data = await response.json();

        const formattedProducts = data.products.map((product) => ({
          id: product.id,
          name: product.title,
          description: product.description,
          price: Math.round(product.price * 85),
          image: product.thumbnail,
          category: product.category,
          brand: product.brand || "NovaMart",
          rating: product.rating
        }));

        if (active) {
          setProducts(formattedProducts);
        }
      } catch (err) {
        if (active) {
          setError("Products could not be loaded. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  // Combine API products with our custom Shoes collection.
  const allProducts = useMemo(() => {
    return [...shoes, ...products];
  }, [products]);

  // Search, filter and sort products.
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    if (search.trim()) {
      const searchValue = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name} ${product.brand || ""} ${product.category || ""}`
          .toLowerCase()
          .includes(searchValue)
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter((product) =>
        product.category?.toLowerCase() === selectedCategory
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [allProducts, search, selectedCategory, sort]);

  // Add product to global cart.
  const handleAddToCart = (product) => {
    addToCart(product, 1, null);
    alert(`${product.name} added to your cart!`);
  };

  // Open category collection.
  const handleCategoryClick = (category) => {
    navigate(`/category/${category}`);
  };

  return (
    <>
      <Navbar />

      <main className="shop-page">
        <div className="container">

          {/* Shop Hero */}
          <section className="shop-hero">
            <div className="shop-hero-content">
              <span>WELCOME TO NOVAMART</span>

              <h1>
                Discover Products.
                <br />
                Enjoy Better Shopping.
              </h1>

              <p>
                Explore quality products across different categories
                at amazing prices.
              </p>

              <Link to="/category/shoes" className="btn btn-primary">
                Explore Shoes →
              </Link>
            </div>
          </section>

          {/* Categories */}
          <section className="shop-categories" id="categories">
            <div className="shop-section-heading">
              <div>
                <span>EXPLORE COLLECTIONS</span>
                <h2>Shop by Category</h2>
              </div>
            </div>

            <div className="row g-4">
              {categoryCards.map((item) => (
                <div
                  className="col-6 col-md-4 col-lg-3"
                  key={item.category}
                >
                  <button
                    type="button"
                    className="shop-category-card"
                    onClick={() =>
                      handleCategoryClick(item.category)
                    }
                  >
                    <div className="shop-category-image">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                      />
                    </div>

                    <div className="shop-category-info">
                      <h5>{item.name}</h5>
                      <p>{item.description}</p>
                      <span>Explore Collection →</span>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Products */}
          <section className="shop-products" id="products">

            <div className="shop-section-heading">
              <div>
                <span>OUR STORE</span>
                <h2>Explore All Products</h2>
              </div>

              <p>
                {filteredProducts.length} products found
              </p>
            </div>

            {/* Search and Filters */}
            <div className="shop-toolbar">

              <input
                type="search"
                className="form-control"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value)
                }
              >
                <option value="all">All Categories</option>
                <option value="shoes">Shoes</option>
                <option value="beauty">Beauty</option>
                <option value="fragrances">Fragrances</option>
                <option value="furniture">Furniture</option>
                <option value="groceries">Groceries</option>
                <option value="laptops">Laptops</option>
                <option value="smartphones">Smartphones</option>
              </select>

              <select
                className="form-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="default">Sort: Default</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>

            </div>

            {/* Loading */}
            {loading && (
              <div className="text-center py-5">
                <div
                  className="spinner-border text-primary"
                  role="status"
                />
                <p className="mt-3">Loading products...</p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="text-center py-5">
                <h4>{error}</h4>
                <button
                  className="btn btn-primary mt-3"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Product Grid */}
            {!loading && !error && (
              <div className="row g-4">
                {filteredProducts.map((product) => (
                  <div
                    className="col-12 col-sm-6 col-lg-3"
                    key={`${product.category}-${product.id}`}
                  >
                    <div className="shop-product-wrapper">
                      <Link
                        to={`/product/${product.id}`}
                        className="shop-product-image-link"
                      >
                        <div className="shop-product-image">
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                          />
                        </div>
                      </Link>

                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && filteredProducts.length === 0 && (
              <div className="text-center py-5">
                <h3>No products found</h3>
                <p>Try another search or category.</p>

                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("all");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}

          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Shop;
