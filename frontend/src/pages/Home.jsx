
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import CategoryCard from "../components/CategoryCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import Banner from "../components/Banner.jsx";

import { useCart } from "../context/CartContext.jsx";
import { getProducts } from "../api.js";

function Home() {
  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Categories
  const categories = [
    { name: "Shirts", icon: "👔", description: "Casual and formal shirts" },
    { name: "Pants", icon: "👖", description: "Jeans and trousers" },
    { name: "Sandals", icon: "🩴", description: "Sandals and slippers" },
    { name: "Shoes", icon: "👟", description: "Sports and casual shoes" },
    { name: "Electronics", icon: "💻", description: "Latest gadgets" },
    { name: "Groceries", icon: "🥑", description: "Daily food essentials" },
    { name: "Women's Fashion", icon: "👗", description: "Fashion and clothing" },
    { name: "Home & Kitchen", icon: "🏠", description: "Home essentials" },
    { name: "Beauty", icon: "💄", description: "Beauty and skincare" },
    { name: "Sports", icon: "⚽", description: "Sports equipment" },
    { name: "Accessories", icon: "⌚", description: "Watches and accessories" },
    { name: "Bags", icon: "🎒", description: "Backpacks and handbags" }
  ];

  // Fetch products from Django + MongoDB
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        if (!Array.isArray(data)) {
          throw new Error(
            data?.error || data?.detail || "Something went wrong"
          );
        }

        const formattedProducts = data.map((product) => ({
          ...product,
          id: product._id || product.id,
          name: product.name || product.title || "Unnamed Product",
          price: Number(product.price || 0),
          image: product.image || product.image_url || "",
          category: product.category || "",
          description: product.description || ""
        }));

        if (active) {
          setProducts(formattedProducts);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load products. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  // Search and category filtering
  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const name = String(product.name || "").toLowerCase();
      const category = String(product.category || "").toLowerCase();
      const description = String(product.description || "").toLowerCase();

      const matchesSearch =
        name.includes(search) ||
        category.includes(search) ||
        description.includes(search);

      const matchesCategory =
        selectedCategory === "All" ||
        category === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Add to cart
  const handleAddToCart = (product) => {
    addToCart?.(product);
  };

  // Category navigation
  const handleCategoryClick = (name) => {
    const collectionRoutes = {
      Shoes: "/shoes",
      Shirts: "/shirts",
      Pants: "/pants",
      Electronics: "/electronics"
    };

    if (collectionRoutes[name]) {
      navigate(collectionRoutes[name]);
      return;
    }

    setSelectedCategory(name);
    setSearchTerm("");

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  // Clear filters
  const clearFilters = () => {
    setSelectedCategory("All");
    setSearchTerm("");
  };

  return (
    <>
      <Navbar />

      <main className="novamart-home">

        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="container">
            <div className="hero-content">
              <span className="hero-tag">
                WELCOME TO NOVAMART
              </span>

              <h1>
                Everything You Need.
                <br />
                All in One Place.
              </h1>

              <p>
                Discover fashion, electronics, groceries, home essentials
                and much more at amazing prices.
              </p>

              <a href="#categories" className="btn btn-warning btn-lg">
                Explore Categories
              </a>
            </div>
          </div>
        </section>

        {/* PROMOTIONAL BANNER */}
        <div className="container my-4">
          <Banner
            title="Mega Shopping Festival"
            subtitle="Amazing deals across fashion, electronics, groceries and more."
            offer="SPECIAL SHOPPING OFFERS"
            buttonText="Shop Now"
            onShopNow={() => navigate("/shop")}
          />
        </div>

        {/* SHOP BY CATEGORY */}
        <section id="categories" className="section-padding">
          <div className="container">
            <div className="section-heading">
              <span className="hero-tag">EXPLORE NOVAMART</span>
              <h2>Shop by Category</h2>
              <p>
                From fashion to groceries, find everything you need.
              </p>
            </div>

            <div className="row g-4">
              {categories.map((category) => (
                <div
                  className="col-6 col-md-4 col-lg-3 col-xl-2"
                  key={category.name}
                >
                  <CategoryCard
                    category={category}
                    onCategoryClick={handleCategoryClick}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED PRODUCTS */}
        <section
          id="products"
          className="section-padding products-section"
        >
          <div className="container">

            <div className="section-heading">
              <span className="hero-tag">OUR COLLECTION</span>

              <h2>
                {selectedCategory === "All"
                  ? "Featured Products"
                  : selectedCategory}
              </h2>

              <p>
                Explore quality products across all shopping categories.
              </p>
            </div>

            {/* CATEGORY FILTERS */}
            <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
              <button
                className={`btn ${selectedCategory === "All"
                    ? "btn-primary"
                    : "btn-outline-primary"
                  }`}
                onClick={() => setSelectedCategory("All")}
              >
                All Products
              </button>

              {categories.map((category) => (
                <button
                  key={category.name}
                  className={`btn ${selectedCategory === category.name
                      ? "btn-primary"
                      : "btn-outline-primary"
                    }`}
                  onClick={() => setSelectedCategory(category.name)}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {/* SEARCH */}
            <div className="mb-4 d-flex justify-content-center">
              <SearchBar onSearch={setSearchTerm} />
            </div>

            {/* PRODUCT COUNT */}
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <p className="mb-0 text-muted">
                Showing {filteredProducts.length} products
              </p>

              {(selectedCategory !== "All" || searchTerm) && (
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* LOADING */}
            {loading && (
              <div className="text-center py-5">
                <div
                  className="spinner-border text-primary"
                  role="status"
                />
                <p className="mt-3">Loading NovaMart products...</p>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="alert alert-danger text-center">
                <h5>Unable to load products</h5>
                <p>{error}</p>

                <button
                  className="btn btn-primary"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* PRODUCTS GRID */}
            {!loading && !error && (
              <div className="row g-4">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <div
                      className="col-12 col-sm-6 col-lg-3"
                      key={product.id}
                    >
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                      />
                    </div>
                  ))
                ) : (
                  <div className="col-12 text-center py-5">
                    <h4>No products found</h4>

                    <p>
                      {products.length === 0
                        ? "Products will appear here after you add them through your admin system."
                        : "Try another product name or shopping category."}
                    </p>

                    <button
                      className="btn btn-primary"
                      onClick={clearFilters}
                    >
                      View All Products
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CART COUNT */}
            <div className="text-center mt-5">
              <p className="fw-bold">
                Items in your cart: {cartCount ?? 0}
              </p>
            </div>

          </div>
        </section>

        {/* SHOPPING BENEFITS */}
        <section className="section-padding">
          <div className="container">
            <div className="row g-4 text-center">

              <div className="col-12 col-md-4">
                <div className="p-4 h-100 shadow-sm rounded">
                  <h2>🚚</h2>
                  <h5>Fast Delivery</h5>
                  <p>Get your orders delivered to your doorstep.</p>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="p-4 h-100 shadow-sm rounded">
                  <h2>🔒</h2>
                  <h5>Secure Shopping</h5>
                  <p>Enjoy a convenient shopping experience.</p>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="p-4 h-100 shadow-sm rounded">
                  <h2>💬</h2>
                  <h5>Customer Support</h5>
                  <p>We're here to help with your shopping needs.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default Home;
