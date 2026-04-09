import "./ProductCard.css";
import { useState } from "react";

type Props = {
  product: any;
  onSelect?: () => void;
  isSelected?: boolean;
  isSelectedForComparison?: boolean;
  onComparisonToggle?: () => void;
  priceSentiment?: {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
  };
  getStockStatus?: (stock: number) => { label: string; color: string; bgColor: string };
  getNextBestOption?: (product: any) => any;
  getCheapestStore?: (product: any) => any;
};

function ProductCard({ product, onSelect, isSelected, isSelectedForComparison, onComparisonToggle, priceSentiment, getStockStatus, getNextBestOption, getCheapestStore }: Props) {
  const [isFavorite, setIsFavorite] = useState(false);

  // Calculate lowest price and price range
  const prices = [
    product.amazon.price,
    product.flipkart.price,
    product.myntra.price,
    product.croma.price
  ];
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const savings = highestPrice - lowestPrice;
  const savingsPercent = Math.round((savings / highestPrice) * 100);

  // Determine if top rated (4.5+ stars)
  const isTopRated = product.rating >= 4.5;

  // Stock status logic
  const cheapestStore = getCheapestStore?.(product);
  const cheapestStockStatus = cheapestStore ? getStockStatus?.(cheapestStore.data.stock) : null;
  const nextBestOption = cheapestStockStatus?.label === "Out of Stock" ? getNextBestOption?.(product) : null;

  return (
    <div className={`card${isSelected ? " selected" : ""}`} onClick={onSelect}>
      {/* Wishlist button */}
      <button
        className="wishlist-btn"
        onClick={(e) => {
          e.stopPropagation();
          setIsFavorite(!isFavorite);
        }}
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>

      {/* Comparison checkbox */}
      <label className="compare-checkbox">
        <input
          type="checkbox"
          checked={isSelectedForComparison || false}
          onChange={(e) => {
            e.stopPropagation();
            onComparisonToggle?.();
          }}
        />
        <span className="checkmark"></span>
      </label>

      {/* Image */}
      <div className="card-image-wrapper">
        <img src={product.image} alt={product.name} />
      </div>

      {/* Badges below image */}
      <div className="card-badges">
        {isTopRated && <span className="badge badge-top-rated">⭐ Top Rated</span>}
        {savings > 0 && <span className="badge badge-save">Save ₹{savings}</span>}
        {priceSentiment && (
          <span
            className="badge badge-sentiment"
            style={{
              backgroundColor: priceSentiment.bgColor,
              color: priceSentiment.color,
              borderColor: priceSentiment.color,
              opacity: 0.95
            }}
          >
            {priceSentiment.label}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="product-category">{product.category}</p>

        {/* Rating and reviews */}
        <div className="product-subtext">
          <span>⭐ {product.rating}</span>
          <span>{product.reviews} reviews</span>
        </div>

        {/* Price section */}
        <div className="price-section">
          <div className="lowest-price">
            <span className="price-label">
              {nextBestOption ? "Next Best Option" : "Best Price"}
            </span>
            <span className="price-value">
              ₹{(nextBestOption ? nextBestOption.data.price : lowestPrice).toLocaleString()}
            </span>
            {cheapestStockStatus && (
              <span
                className="stock-status"
                style={{
                  color: cheapestStockStatus.color,
                  backgroundColor: cheapestStockStatus.bgColor,
                  padding: "2px 6px",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "500",
                  marginLeft: "8px"
                }}
              >
                {nextBestOption ? `${nextBestOption.name} - ${getStockStatus?.(nextBestOption.data.stock)?.label}` : cheapestStockStatus.label}
              </span>
            )}
          </div>
          {savings > 0 && (
            <div className="save-indicator">
              <div className="save-bar">
                <div
                  className="save-fill"
                  style={{
                    width: `${(savings / highestPrice) * 100}%`
                  }}
                ></div>
              </div>
              <span className="save-text">{savingsPercent}% difference</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="card-cta">
          <span>Compare All Prices</span>
          <span className="arrow">→</span>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;