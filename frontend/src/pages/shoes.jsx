
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useCart } from "../context/CartContext.jsx";

function Shoes() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("all");
  const [sort, setSort] = useState("default");

  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function loadShoes() {
      try {
        setLoading(true);
        setError("");

        const [menResponse, womenResponse] = await Promise.all([
          fetch(
            "https://dummyjson.com/products/category/mens-shoes",
            { signal: controller.signal }
          ),
          fetch(
            "https://dummyjson.com/products/category/womens-shoes",
            { signal: controller.signal }
          )
        ]);

        if (!menResponse.ok || !womenResponse.ok) {
          throw new Error("Unable to load shoes.");
        }

        const [menData, womenData] = await Promise.all([
          menResponse.json(),
          womenResponse.json()
        ]);

        const allShoes = [
          ...menData.products.map((shoe) => ({
            ...shoe,
            gender: "men"
          })),
          ...womenData.products.map((shoe) => ({
            ...shoe,
            gender: "women"
          }))
        ];

        setProducts(allShoes);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadShoes();

    return () => controller.abort();
  }, []);

  const filteredShoes = useMemo(() => {
    let result = products.filter((shoe) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        shoe.title?.toLowerCase().includes(searchValue) ||
        shoe.brand?.toLowerCase().includes(searchValue) ||
        shoe.category?.toLowerCase().includes(searchValue);

      const matchesGender =
        gender === "all" || shoe.gender === gender;

      return matchesSearch && matchesGender;
    });

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, search, gender, sort]);

  const handleAddToCart = (shoe) => {
    if (typeof addToCart === "function") {
      addToCart(shoe);
    }
  };

  return (
    <>
      <Navbar />

      {/* Shoes Hero */}
      <section className="shoes-hero">
        <div className="container">
          <span className="shoes-hero-badge">
            NOVAMART FOOTWEAR
          </span>

          <h1>Find Your Perfect Shoes</h1>

          <p>
            Discover stylish, comfortable and sporty footwear.
          </p>

          <p>
            Explore our men's and women's collections.
          </p>

          <Link to="/shop" className="shoes-hero-btn">
            Explore All Products
          </Link>
        </div>
      </section>

      <main className="container shoes-page">

        {/* Heading */}
        <div className="shoes-heading">
          <div>
            <h2>All Shoes</h2>
            <p>Find your next favourite pair.</p>
          </div>

          <span className="shoes-product-count">
            {filteredShoes.length} Products
          </span>
        </div>

        {/* Search and filters */}
        <div className="shoes-filters">

          <div className="shoes-search">
            <input
              type="search"
              placeholder="Search shoes or brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search shoes"
            />
            <span>⌕</span>
          </div>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            aria-label="Filter by gender"
          >
            <option value="all">All Shoes</option>
            <option value="men">Men's Shoes</option>
            <option value="women">Women's Shoes</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort shoes"
          >
            <option value="default">Sort By</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="shoes-loading">
            <div className="spinner-border text-primary"></div>
            <p>Loading shoe collection...</p>
          </div>
        )}

        {/* Error */}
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

        {/* Products */}
        {!loading && !error && (
          <div className="row g-4">

            {filteredShoes.map((shoe) => {
              const productPrice = Math.round(shoe.price * 85);

              return (
                <div
                  className="col-6 col-md-4 col-lg-3"
                  key={shoe.id}
                >
                  <div className="shoes-product-card">

                    <Link
                      to={`/product/${shoe.id}`}
                      state={{
                        product: {
                          ...shoe,
                          id: shoe.id,
                          name: shoe.title,
                          image: shoe.thumbnail,
                          price: productPrice
                        }
                      }}
                      className="shoes-image-link"
                    >
                      <div className="shoes-image-wrapper">

                        <img
                          src={shoe.thumbnail}
                          alt={shoe.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://placehold.co/600x600?text=Image+Unavailable";
                          }}
                        />

                        <span className="shoes-gender-badge">
                          {shoe.gender === "men" ? "Men" : "Women"}
                        </span>

                      </div>
                    </Link>

                    <div className="shoes-product-info">

                      <p className="shoes-brand">
                        {shoe.brand || "Footwear"}
                      </p>

                      <h5>{shoe.title}</h5>

                      <p className="shoes-rating">
                        ⭐ {shoe.rating} / 5
                      </p>

                      <h4 className="shoes-price">
                        ₹{productPrice.toLocaleString("en-IN")}
                      </h4>

                      <div className="shoes-card-buttons">

                        <Link
                          to={`/product/${shoe.id}`}
                          state={{
                            product: {
                              ...shoe,
                              id: shoe.id,
                              name: shoe.title,
                              image: shoe.thumbnail,
                              price: productPrice
                            }
                          }}
                          className="shoes-view-btn"
                        >
                          View Product
                        </Link>

                        <button
                          type="button"
                          className="shoes-cart-btn"
                          onClick={() => handleAddToCart({
                            ...shoe,
                            id: shoe.id,
                            name: shoe.title,
                            image: shoe.thumbnail,
                            price: productPrice
                          })}
                        >
                          🛒 Add to Cart
                        </button>

                      </div>

                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredShoes.length === 0 && (
          <div className="shoes-empty">
            <h3>No Shoes Found</h3>
            <p>Try searching for another shoe or brand.</p>

            <button
              className="shoes-reset-btn"
              onClick={() => {
                setSearch("");
                setGender("all");
                setSort("default");
              }}
            >
              Show All Shoes
            </button>
          </div>
        )}

      </main>

      <Footer />
    </>
  );
}

export default Shoes;
