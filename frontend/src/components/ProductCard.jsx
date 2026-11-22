
import React from "react";
import { Link } from "react-router-dom";

function ProductCard({ product, onAddToCart }) {
  if (!product) return null;

  const productId = product.id || product._id;
  const productName = product.name || product.title || "Product";

  const productImage =
    product.image ||
    product.thumbnail ||
    "https://placehold.co/600x600?text=Product";

  const price = Number(product.price || 0);

  return (
    <div className="product-card h-100">

      <Link
        to={`/product/${encodeURIComponent(productId)}`}
        state={{ product }}
        className="product-card-link"
      >
        <div className="product-image-wrapper">
          <img
            src={productImage}
            alt={productName}
            className="product-card-image"
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/600x600?text=Image+Unavailable";
            }}
          />

          <span className="product-discount-badge">
            30% OFF
          </span>

          <span className="quick-view-label">
            View Details
          </span>
        </div>

        <div className="product-card-body">
          <small className="product-category">
            {product.category || "General"}
          </small>

          <h5>{productName}</h5>

          <p className="product-description">
            {product.description || "Explore this amazing product."}
          </p>

          <div className="product-price">
            ₹{price.toLocaleString("en-IN")}
          </div>

          <span className="view-product">
            View Product →
          </span>
        </div>
      </Link>

      <div className="product-card-actions">
        <button
          type="button"
          className="add-to-cart-btn"
          onClick={() => onAddToCart?.(product)}
        >
          <span>🛒</span> Add to Cart
        </button>
      </div>

    </div>
  );
}

export default ProductCard;
