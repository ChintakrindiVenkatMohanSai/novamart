
import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import shoes from "../data/shoes.js";

function CategoryProducts() {
  const { category } = useParams();

  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");

  const isShoes = category?.toLowerCase() === "shoes";

  const products = isShoes ? shoes : [];

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) =>
      product.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }

    return result;
  }, [products, search, sort]);

  return (
    <>
      <Navbar />

      <section className="category-page">
        <div className="container">

          {/* BREADCRUMB */}
          <div className="category-breadcrumb">
            <Link to="/">Home</Link>
            {" / "}
            <Link to="/shop">Shop</Link>
            {" / "}
            {category}
          </div>

          {/* HEADING */}
          <div className="category-heading">
            <span className="category-label">
              NOVAMART COLLECTION
            </span>

            <h1>
              {isShoes
                ? "Shoes Collection"
                : category}
            </h1>

            <p>
              Discover stylish, comfortable shoes for every occasion.
            </p>
          </div>

          {isShoes ? (
            <>
              {/* TOOLBAR */}
              <div className="category-toolbar">

                <div>
                  <h5>All Shoes</h5>
                  <p>
                    {filteredProducts.length} products available
                  </p>
                </div>

                <div className="category-controls">

                  <input
                    type="search"
                    placeholder="Search shoes..."
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                  />

                  <select
                    value={sort}
                    onChange={(e) =>
                      setSort(e.target.value)
                    }
                  >
                    <option value="default">
                      Sort: Default
                    </option>

                    <option value="low">
                      Price: Low to High
                    </option>

                    <option value="high">
                      Price: High to Low
                    </option>

                    <option value="rating">
                      Top Rated
                    </option>
                  </select>

                </div>
              </div>

              {/* SHOE PRODUCTS */}
              <div className="row g-4">

                {filteredProducts.map((product) => {

                  const discount =
                    product.oldPrice > 0
                      ? Math.round(
                          ((product.oldPrice - product.price) /
                            product.oldPrice) *
                            100
                        )
                      : 0;

                  return (
                    <div
                      className="col-12 col-sm-6 col-lg-3"
                      key={product.id}
                    >

                      <div className="shoe-card">

                        {/* PRODUCT IMAGE */}
                        <Link
                          to={`/product/${encodeURIComponent(product.id)}`}
                          state={{ product }}
                          className="shoe-image-link"
                        >
                          <div className="shoe-image">

                            <img
                              src={product.image}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://placehold.co/600x600?text=Shoe";
                              }}
                            />

                            <span className="shoe-discount">
                              {discount}% OFF
                            </span>

                          </div>
                        </Link>

                        {/* PRODUCT INFORMATION */}
                        <div className="shoe-info">

                          <span className="shoe-brand">
                            {product.brand}
                          </span>

                          <h5>{product.name}</h5>

                          <div className="shoe-rating">
                            ⭐ {product.rating || "New"}
                          </div>

                          <p>{product.description}</p>

                          {/* PRICE */}
                          <div className="shoe-prices">

                            <strong>
                              ₹{Number(product.price).toLocaleString("en-IN")}
                            </strong>

                            <del>
                              ₹{Number(product.oldPrice || 0).toLocaleString("en-IN")}
                            </del>

                          </div>

                          {/* VIEW PRODUCT */}
                          <Link
                            to={`/product/${encodeURIComponent(product.id)}`}
                            state={{ product }}
                            className="btn btn-primary w-100 mt-3"
                          >
                            View Product
                          </Link>

                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>

              {/* NO PRODUCTS */}
              {filteredProducts.length === 0 && (
                <div className="text-center py-5">

                  <h4>No shoes found</h4>

                  <p>
                    Try another search.
                  </p>

                </div>
              )}

            </>
          ) : (

            <div className="text-center py-5">

              <h3>Collection coming soon!</h3>

              <p>
                We are preparing this collection for you.
              </p>

              <Link
                to="/shop"
                className="btn btn-primary"
              >
                Continue Shopping
              </Link>

            </div>

          )}

        </div>
      </section>

      <Footer />
    </>
  );
}

export default CategoryProducts;
