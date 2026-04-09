import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import PriceChart from "./components/PriceChart";
import PriceHistoryChart from "./components/PriceHistoryChart";
import ProductModal from "./components/ProductModal";
import { products } from "./data/products";

function App() {

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [dealFilter, setDealFilter] = useState("All");
  const [selected, setSelected] = useState<any | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<any[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [currentProducts, setCurrentProducts] = useState(products);

  // Real-time stock simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProducts(prevProducts =>
        prevProducts.map(product => ({
          ...product,
          amazon: {
            ...product.amazon,
            stock: Math.max(0, product.amazon.stock + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0))
          },
          flipkart: {
            ...product.flipkart,
            stock: Math.max(0, product.flipkart.stock + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0))
          },
          myntra: {
            ...product.myntra,
            stock: Math.max(0, product.myntra.stock + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0))
          },
          croma: {
            ...product.croma,
            stock: Math.max(0, product.croma.stock + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0))
          }
        }))
      );
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const categories = ["All", ...Array.from(new Set(currentProducts.map((p) => p.category)))];

  const getLowestPrice = (product: any) =>
    Math.min(product.amazon.price, product.flipkart.price, product.myntra.price, product.croma.price);

  const getHighestPrice = (product: any) =>
    Math.max(product.amazon.price, product.flipkart.price, product.myntra.price, product.croma.price);

  const getSavings = (product: any) => getHighestPrice(product) - getLowestPrice(product);

  const getPriceSentiment = (product: any) => {
    const prices = [product.amazon.price, product.flipkart.price, product.myntra.price, product.croma.price];
    const lowestPrice = Math.min(...prices);
    const averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const percentageDiff = ((averagePrice - lowestPrice) / averagePrice) * 100;

    if (percentageDiff >= 10) return { label: "Great Deal", color: "#a5d6a7", bgColor: "rgba(76, 175, 80, 0.25)", borderColor: "rgba(76, 175, 80, 0.5)" };
    if (percentageDiff >= 5) return { label: "Good Deal", color: "#ffb74d", bgColor: "rgba(255, 152, 0, 0.25)", borderColor: "rgba(255, 152, 0, 0.5)" };
    if (percentageDiff >= 2) return { label: "Fair Price", color: "#64b5f6", bgColor: "rgba(33, 150, 243, 0.25)", borderColor: "rgba(33, 150, 243, 0.5)" };
    return { label: "Wait for Sale", color: "#ef9a9a", bgColor: "rgba(244, 67, 54, 0.25)", borderColor: "rgba(244, 67, 54, 0.5)" };
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "Out of Stock", color: "#f44336", bgColor: "rgba(244, 67, 54, 0.1)" };
    if (stock <= 2) return { label: `Low Stock (${stock} left!)`, color: "#ff9800", bgColor: "rgba(255, 152, 0, 0.1)" };
    return { label: "In Stock", color: "#4caf50", bgColor: "rgba(76, 175, 80, 0.1)" };
  };

  const getNextBestOption = (product: any) => {
    const stores = [
      { name: "amazon", data: product.amazon },
      { name: "flipkart", data: product.flipkart },
      { name: "myntra", data: product.myntra },
      { name: "croma", data: product.croma }
    ];

    // Sort by price, then by stock availability
    const sortedStores = stores
      .filter(store => store.data.stock > 0)
      .sort((a, b) => {
        if (a.data.price !== b.data.price) return a.data.price - b.data.price;
        return b.data.stock - a.data.stock; // Prefer higher stock for same price
      });

    return sortedStores.length > 0 ? sortedStores[0] : null;
  };

  const getCheapestStore = (product: any) => {
    const stores = [
      { name: "amazon", data: product.amazon },
      { name: "flipkart", data: product.flipkart },
      { name: "myntra", data: product.myntra },
      { name: "croma", data: product.croma }
    ];

    return stores.reduce((cheapest, current) =>
      current.data.price < cheapest.data.price ? current : cheapest
    );
  };

  let filteredProducts = currentProducts
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => category === "All" || p.category === category)
    .filter((p) => {
      if (dealFilter === "All") return true;
      const sentiment = getPriceSentiment(p);
      return sentiment.label === dealFilter;
    })
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "price-low") return getLowestPrice(a) - getLowestPrice(b);
      if (sortBy === "price-high") return getLowestPrice(b) - getLowestPrice(a);
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "saving") return getSavings(b) - getSavings(a);
      if (sortBy === "deal") {
        const sentimentA = getPriceSentiment(a);
        const sentimentB = getPriceSentiment(b);
        const order = ["Great Deal", "Good Deal", "Fair Price", "Wait for Sale"];
        return order.indexOf(sentimentA.label) - order.indexOf(sentimentB.label);
      }
      return 0;
    });

  // Handle product click
  const handleProductClick = (product: any) => {
    setSelected(product);
    setShowModal(true);
  };

  // Handle comparison selection
  const handleComparisonToggle = (product: any) => {
    setSelectedForComparison(prev => {
      const isSelected = prev.some(p => p.id === product.id);
      if (isSelected) {
        return prev.filter(p => p.id !== product.id);
      } else if (prev.length < 2) {
        return [...prev, product];
      }
      return prev;
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setSelected(null);
  };

  const closeComparison = () => {
    setShowComparison(false);
    setSelectedForComparison([]);
  };

  const bestStore = selected ? [
    { name: "Amazon", price: selected.amazon.price },
    { name: "Flipkart", price: selected.flipkart.price },
    { name: "Myntra", price: selected.myntra.price },
    { name: "Croma", price: selected.croma.price }
  ].reduce((best, item) => item.price < best.price ? item : best) : null;

  return (
    <div className="app-shell">
      <Navbar search={search} onSearch={setSearch} />

      {/* 🛒 PRODUCTS */}
      <div className="product-area">
        <div className="product-header">
          <h2 className="product-heading">🔍 Compare Prices & Find Best Deals</h2>
          <p className="product-slogan">Explore amazing products across all top marketplaces. Smart comparison, smarter shopping!</p>

          <div className="deals-summary">
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
              <span style={{
                color: "#4caf50",
                fontSize: "0.8rem",
                fontWeight: "500",
                background: "rgba(76, 175, 80, 0.1)",
                padding: "4px 12px",
                borderRadius: "20px",
                border: "1px solid rgba(76, 175, 80, 0.3)",
                animation: "pulse 2s infinite"
              }}>
                🔄 Live Stock Updates
              </span>
            </div>
            {(() => {
              const deals = currentProducts.map(p => getPriceSentiment(p));
              const greatDeals = deals.filter(d => d.label === "Great Deal").length;
              const goodDeals = deals.filter(d => d.label === "Good Deal").length;
              const totalSavings = currentProducts.reduce((sum, p) => sum + getSavings(p), 0);

              return (
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center", marginTop: "12px" }}>
                  <span style={{ color: "#4caf50", fontSize: "0.9rem", fontWeight: "600" }}>
                    🔥 {greatDeals} Great Deals
                  </span>
                  <span style={{ color: "#ff9800", fontSize: "0.9rem", fontWeight: "600" }}>
                    ⭐ {goodDeals} Good Deals
                  </span>
                  <span style={{ color: "#f9d679", fontSize: "0.9rem", fontWeight: "600" }}>
                    💰 ₹{totalSavings.toLocaleString()} Total Savings
                  </span>
                </div>
              );
            })()}
          </div>
        </div>

        <div className="product-toolbar">
          <div className="toolbar-left">
            <p>Explore top deals across categories</p>
            <button
              className="filter-reset"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setSortBy("name");
                setDealFilter("All");
              }}
            >
              Reset filters
            </button>
          </div>

          <div className="toolbar-right">
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>

            <label>
              Deal Type
              <select value={dealFilter} onChange={(e) => setDealFilter(e.target.value)}>
                <option value="All">All Deals</option>
                <option value="Great Deal">Great Deals</option>
                <option value="Good Deal">Good Deals</option>
                <option value="Fair Price">Fair Prices</option>
                <option value="Wait for Sale">Wait for Sale</option>
              </select>
            </label>

            <label>
              Sort by
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="name">Name A–Z</option>
                <option value="price-low">Lowest price</option>
                <option value="price-high">Highest price</option>
                <option value="rating">Top rated</option>
                <option value="saving">Highest savings</option>
                <option value="deal">Best deals first</option>
              </select>
            </label>

            {selectedForComparison.length > 0 && (
              <button
                className="compare-btn"
                onClick={() => setShowComparison(true)}
                disabled={selectedForComparison.length !== 2}
              >
                Compare ({selectedForComparison.length}/2)
              </button>
            )}
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isSelected={showModal && selected ? p.id === selected.id : false}
                isSelectedForComparison={selectedForComparison.some(sp => sp.id === p.id)}
                onSelect={() => handleProductClick(p)}
                onComparisonToggle={() => handleComparisonToggle(p)}
                priceSentiment={getPriceSentiment(p)}
                getStockStatus={getStockStatus}
                getNextBestOption={getNextBestOption}
                getCheapestStore={getCheapestStore}
              />
            ))
          ) : (
            <h2>No products found 😢</h2>
          )}
        </div>
      </div>

      {showModal && selected && (
        <ProductModal 
          product={selected} 
          onClose={closeModal}
          selectedForComparison={selectedForComparison}
          getStockStatus={getStockStatus}
        />
      )}

      {showComparison && selectedForComparison.length === 2 && (
        <div
          onClick={closeComparison}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "1200px",
              maxHeight: "90vh",
              backgroundColor: "rgba(12, 16, 30, 0.98)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "22px",
              padding: "20px",
              boxShadow: "0 30px 90px rgba(0,0,0,0.45)",
              position: "relative",
              color: "#f5f4ef",
              overflowY: "auto"
            }}
          >
            <button
              onClick={closeComparison}
              style={{
                position: "absolute",
                top: "18px",
                right: "18px",
                border: "none",
                background: "#333",
                color: "white",
                padding: "8px 12px",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              Close
            </button>

            <h2 style={{ marginTop: 0, marginBottom: "20px", textAlign: "center", color: "#f9d679" }}>
              Product Comparison
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {selectedForComparison.map((product) => {
                const lowestPrice = Math.min(
                  product.amazon.price,
                  product.flipkart.price,
                  product.myntra.price,
                  product.croma.price
                );
                const bestStore = [
                  { name: "Amazon", price: product.amazon.price },
                  { name: "Flipkart", price: product.flipkart.price },
                  { name: "Myntra", price: product.myntra.price },
                  { name: "Croma", price: product.croma.price }
                ].reduce((best, item) => item.price < best.price ? item : best);

                return (
                  <div key={product.id} style={{
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "16px",
                    padding: "16px",
                    background: "rgba(255,255,255,0.02)"
                  }}>
                    <div style={{ textAlign: "center", marginBottom: "16px" }}>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{
                          width: "120px",
                          height: "120px",
                          objectFit: "contain",
                          marginBottom: "8px"
                        }}
                      />
                      <h3 style={{ margin: "8px 0", fontSize: "1.1rem" }}>{product.name}</h3>
                      <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ color: "#f9d679", fontWeight: 700, background: "rgba(249,214,121,0.12)", padding: "4px 8px", borderRadius: "999px", fontSize: "0.7rem" }}>
                          {product.category}
                        </span>
                        <span style={{ color: "#d7cfa7", fontSize: "0.8rem" }}>⭐ {product.rating}</span>
                      </div>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr>
                          <th style={{ padding: "8px", textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#f9d679", fontSize: "0.85rem" }}>
                            Store
                          </th>
                          <th style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#f9d679", fontSize: "0.85rem" }}>
                            Price
                          </th>
                          <th style={{ padding: "8px", textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#f9d679", fontSize: "0.85rem" }}>
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: "Amazon", price: product.amazon.price, link: product.amazon.link, color: "#FF9900" },
                          { name: "Flipkart", price: product.flipkart.price, link: product.flipkart.link, color: "#2874F0" },
                          { name: "Myntra", price: product.myntra.price, link: product.myntra.link, color: "#d61d66" },
                          { name: "Croma", price: product.croma.price, link: product.croma.link, color: "#f9d679", textColor: "#111" }
                        ].map((store) => (
                          <tr key={store.name}>
                            <td style={{ padding: "8px", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#f5f4ef" }}>
                              {store.name}
                            </td>
                            <td style={{ padding: "8px", textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#f5f4ef", fontWeight: "bold" }}>
                              ₹{store.price}
                            </td>
                            <td style={{ padding: "8px", textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                              <a
                                href={store.link}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  padding: "6px 10px",
                                  background: store.color,
                                  color: store.textColor || "white",
                                  borderRadius: "6px",
                                  textDecoration: "none",
                                  fontSize: "0.75rem",
                                  fontWeight: 600
                                }}
                              >
                                Buy
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div style={{
                      marginTop: "12px",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      background: lowestPrice === bestStore.price ? "rgba(76, 175, 80, 0.1)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${lowestPrice === bestStore.price ? "rgba(76, 175, 80, 0.3)" : "rgba(255,255,255,0.1)"}`,
                      textAlign: "center",
                      fontSize: "0.85rem",
                      color: lowestPrice === bestStore.price ? "#81c784" : "#f9d679"
                    }}>
                      Best: {bestStore.name} - ₹{bestStore.price}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;