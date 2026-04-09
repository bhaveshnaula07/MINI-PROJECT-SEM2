import "./ProductModal.css";
import PriceChart from "./PriceChart";
import PriceHistoryChart from "./PriceHistoryChart";

type Props = {
  product: any;
  onClose: () => void;
  selectedForComparison?: any[];
  getStockStatus?: (stock: number) => { label: string; color: string; bgColor: string };
};

function ProductModal({ product, onClose, getStockStatus }: Props) {
  const prices = [product.amazon.price, product.flipkart.price, product.myntra.price, product.croma.price];
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const savings = highestPrice - lowestPrice;

  const stores = [
    { name: "Amazon", price: product.amazon.price, link: product.amazon.link, stock: product.amazon.stock, color: "#FF9900" },
    { name: "Flipkart", price: product.flipkart.price, link: product.flipkart.link, stock: product.flipkart.stock, color: "#2874F0" },
    { name: "Myntra", price: product.myntra.price, link: product.myntra.link, stock: product.myntra.stock, color: "#d61d66" },
    { name: "Croma", price: product.croma.price, link: product.croma.link, stock: product.croma.stock, color: "#f9d679" }
  ];

  const bestStore = stores.reduce((best, store) => store.price < best.price ? store : best);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          ✕ Close
        </button>

        {/* Header Section */}
        <div className="modal-header">
          <div className="modal-image">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="modal-title-section">
            {product.brand && <div className="product-brand">🏢 {product.brand}</div>}
            <h1 className="product-title">{product.name}</h1>

            <div className="product-meta">
              <div className="meta-badge" style={{ background: "rgba(255, 193, 7, 0.25)", color: "#fff9c4", borderColor: "#ffd700", textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
                ⭐ {product.rating} Rating
              </div>
              <div className="meta-badge" style={{ background: "rgba(100, 200, 255, 0.25)", color: "#e0f2f1", borderColor: "#4dd0e1", textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
                💬 {product.reviews.toLocaleString()} Reviews
              </div>
              <div className="meta-badge" style={{ background: "rgba(100, 200, 255, 0.25)", color: "#e0f2f1", borderColor: "#4dd0e1", textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
                📂 {product.category}
              </div>
            </div>

            {product.description && <div className="modal-description">📝 {product.description}</div>}

            {/* Price Highlight */}
            <div style={{ padding: "16px", background: "linear-gradient(135deg, rgba(76, 175, 80, 0.15), rgba(76, 175, 80, 0.08))", border: "1.5px solid rgba(76, 175, 80, 0.25)", borderRadius: "14px", marginTop: "14px" }}>
              <div style={{ fontSize: "0.75rem", color: "#81c784", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: "4px" }}>💰 Best Price</div>
              <div style={{ fontSize: "1.8rem", color: "#76ff03", fontWeight: 900 }}>₹{bestStore.price.toLocaleString()}</div>
              <div style={{ fontSize: "0.85rem", color: "#c8e6c9", marginTop: "6px" }}>Save ₹{savings.toLocaleString()} vs highest price</div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        {product.features && product.features.length > 0 && (
          <div className="modal-section">
            <div className="modal-section-title">✨ Key Features</div>
            <div className="features-list">
              {product.features.map((feature: string, idx: number) => (
                <div key={idx} className="feature-item">
                  <span style={{ color: "#ffeb3b", fontSize: "1.1rem" }}>•</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Specifications */}
        {product.specs && (
          <div className="modal-section">
            <div className="modal-section-title">⚙️ Specifications</div>
            <div className="specs-grid">
              {Object.entries(product.specs).map(([key, value]: [string, any]) => (
                <div key={key} className="spec-item">
                  <div className="spec-label">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                  <div className="spec-value">{Array.isArray(value) ? value.join(", ") : value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Warranty */}
        {product.warranty && (
          <div className="modal-section">
            <div className="warranty-info">
              <div className="warranty-label">🛡️ Warranty</div>
              {product.warranty}
            </div>
          </div>
        )}

        {/* Price Comparison */}
        <div className="modal-section">
          <div className="modal-section-title">📊 Price Across Stores</div>
          <div className="price-comparison">
            {stores.map((store) => {
              const stockStatus = getStockStatus?.(store.stock) || { label: "In Stock", color: "#4caf50", bgColor: "rgba(76, 175, 80, 0.1)" };
              return (
                <div key={store.name} className="price-card">
                  <div className="price-store-name">{store.name}</div>
                  <div className="price-amount">₹{store.price.toLocaleString()}</div>
                  <div
                    className="stock-badge"
                    style={{
                      color: stockStatus.color,
                      backgroundColor: stockStatus.bgColor,
                      border: `1px solid ${stockStatus.color}`,
                      opacity: 0.9
                    }}
                  >
                    {stockStatus.label}
                  </div>
                  <a href={store.link} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                    <button
                      className="buy-btn"
                      disabled={store.stock === 0}
                      style={{
                        cursor: store.stock === 0 ? "not-allowed" : "pointer"
                      }}
                    >
                      {store.stock === 0 ? "Out of Stock" : `Visit ${store.name}`}
                    </button>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Price Chart Visualization */}
        <div className="modal-section">
          <div className="modal-section-title">💹 Price Comparison Chart</div>
          <div className="chart-container">
            <PriceChart 
              amazon={product.amazon.price}
              flipkart={product.flipkart.price}
              myntra={product.myntra.price}
              croma={product.croma.price}
            />
          </div>
        </div>

        {/* Price History */}
        <div className="modal-section">
          <div className="modal-section-title">📈 30-Day Price Trend</div>
          <div className="chart-container">
            <PriceHistoryChart currentPrice={lowestPrice} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
