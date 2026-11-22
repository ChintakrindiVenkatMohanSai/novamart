
import React from "react";

function Banner({
  title = "Big Shopping Sale",
  subtitle = "Discover amazing products at amazing prices.",
  offer = "UP TO 50% OFF",
  buttonText = "Shop Now",
  image = "",
  onShopNow,
}) {
  return (
    <section
      className="promo-banner"
      style={
        image
          ? {
              backgroundImage: `linear-gradient(90deg, rgba(15,23,42,0.9), rgba(15,23,42,0.3)), url(${image})`,
            }
          : {}
      }
    >
      <div className="promo-banner-content">
        <span className="promo-offer">{offer}</span>

        <h2>{title}</h2>

        <p>{subtitle}</p>

        <button
          type="button"
          className="btn btn-warning btn-lg"
          onClick={onShopNow}
        >
          {buttonText}
        </button>
      </div>
    </section>
  );
}

export default Banner;
