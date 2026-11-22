
import React from "react";
import { useNavigate } from "react-router-dom";

function CategoryCard({ category }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/category/${encodeURIComponent(category.name.toLowerCase())}`);
  };

  return (
    <div
      className="category-card"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleClick();
        }
      }}
    >
      <div className="category-image">
        {category.image ? (
          <img src={category.image} alt={category.name} />
        ) : (
          <span>{category.icon || "🛍️"}</span>
        )}
      </div>

      <div className="category-info">
        <h5>{category.name}</h5>
        <p>{category.description || "Explore products"}</p>
      </div>
    </div>
  );
}

export default CategoryCard;
