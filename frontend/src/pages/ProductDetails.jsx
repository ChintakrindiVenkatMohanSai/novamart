
import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();

  const [product, setProduct] = useState(
    location.state?.product || null
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");

  // LOAD PRODUCT
  useEffect(() => {
    const passedProduct = location.state?.product;

    // First priority: product passed from ProductCard
    if (
      passedProduct &&
      (
        String(passedProduct.id) === String(id) ||
        String(passedProduct._id) === String(id)
      )
    ) {
      setProduct(passedProduct);
      return;
    }

    // Second priority: search saved products
    try {
      const savedProducts = JSON.parse(
        localStorage.getItem("novamart-products") || "[]"
      );

      const productList = Array.isArray(savedProducts)
        ? savedProducts
        : [];

      const foundProduct = productList.find(
        (item) =>
          String(item.id) === String(id) ||
          String(item._id) === String(id)
      );

      setProduct(foundProduct || null);
    } catch (error) {
      console.error("Product loading error:", error);
      setProduct(null);
    }
  }, [id, location.state]);

  // UPDATE PRODUCT IMAGE
  useEffect(() => {
    if (product) {
      setSelectedImage(
        product.image ||
        product.thumbnail ||
        ""
      );
    }
  }, [product]);

  // FORMAT PRICE
  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (!product) return;

    try {
      const existingCart = JSON.parse(
        localStorage.getItem("novamart-cart") || "[]"
      );

      const cart = Array.isArray(existingCart)
        ? existingCart
        : [];

      const existingItem = cart.find(
        (item) =>
          String(item.id || item._id) ===
          String(product.id || product._id)
      );

      let updatedCart;

      if (existingItem) {
        updatedCart = cart.map((item) =>
          String(item.id || item._id) ===
          String(product.id || product._id)
            ? {
                ...item,
                quantity:
                  Number(item.quantity || 1) + quantity,
              }
            : item
        );
      } else {
        updatedCart = [
          ...cart,
          {
            ...product,
            quantity,
          },
        ];
      }

      localStorage.setItem(
        "novamart-cart",
        JSON.stringify(updatedCart)
      );

      alert("Product added to cart successfully!");
    } catch (error) {
      console.error("Cart error:", error);
      alert("Unable to add product to cart.");
    }
  };

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <>
        <Navbar />

        <main className="container text-center py-5">
          <h2>Product Not Found</h2>

          <p>
            We couldn't find this product in the catalogue.
          </p>

          <p className="text-muted">
            Product ID: {id}
          </p>

          <Link
            to="/shop"
            className="btn btn-primary mt-3"
          >
            Continue Shopping
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  const productName =
    product.name || product.title || "Product";

  const productImage =
    product.image ||
    product.thumbnail ||
    "https://placehold.co/600x600?text=Product";

  const price = Number(product.price || 0);
  const originalPrice = Math.round(price * 1.3);

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="container">

          {/* BREADCRUMB */}
          <div className="product-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>

            <Link to="/shop">Shop</Link>
            <span>/</span>

            <span>
              {product.category || "Products"}
            </span>
          </div>

          <div className="row g-5">

            {/* PRODUCT IMAGE */}
            <div className="col-12 col-md-6">
              <div className="product-details-image-box">

                <span className="product-details-discount">
                  30% OFF
                </span>

                <img
                  src={selectedImage || productImage}
                  alt={productName}
                  className="product-details-main-image"
                  onError={(event) => {
                    event.currentTarget.src =
                      "https://placehold.co/600x600?text=Image+Unavailable";
                  }}
                />

              </div>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="col-12 col-md-6">
              <div className="product-details-information">

                <span className="product-details-category">
                  {product.subcategory || product.category || "General"}
                </span>

                <h1>{productName}</h1>

                {/* RATING */}
                <div className="product-details-rating">
                  <span>★★★★★</span>
                  <small>Demo rating</small>
                </div>

                {/* PRICE */}
                <div className="product-details-price">
                  <strong>
                    {formatPrice(price)}
                  </strong>

                  <del>
                    {formatPrice(originalPrice)}
                  </del>

                  <span>30% OFF</span>
                </div>

                {/* DESCRIPTION */}
                <p className="product-details-description">
                  {product.description ||
                    "Discover quality and convenience with this NovaMart product."}
                </p>

                {/* STOCK */}
                <div className="product-details-stock">
                  <span className="stock-dot"></span>
                  Available in our collection
                </div>

                {/* QUANTITY */}
                <div className="product-quantity">
                  <label>Quantity</label>

                  <div className="quantity-controls">

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((previous) =>
                          Math.max(1, previous - 1)
                        )
                      }
                    >
                      −
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((previous) =>
                          previous + 1
                        )
                      }
                    >
                      +
                    </button>

                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="product-details-actions">

                  <button
                    type="button"
                    className="add-cart-details-btn"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </button>

                  <Link
                    to="/cart"
                    className="buy-now-details-btn"
                  >
                    View Cart
                  </Link>

                </div>

                {/* BENEFITS */}
                <div className="product-details-benefits">
                  <p>🚚 Convenient delivery</p>
                  <p>🔒 Secure shopping experience</p>
                  <p>💬 Customer support</p>
                </div>

              </div>
            </div>

          </div>

          {/* PRODUCT DESCRIPTION */}
          <section className="product-description-section">

            <h3>Product Description</h3>

            <p>
              {product.description ||
                "Explore this product from the NovaMart collection."}
            </p>

            <p>
              Category: {product.category || "General"}
            </p>

          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
