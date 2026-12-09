import { useEffect, useMemo, useState } from "react";
import { products } from "./data/products.js";
import AutomobilesPage from "./AutomobilesPage.jsx";
import RoomRentalApp from "./room-rental/RoomRentalApp.jsx";
import "./style.css";

const categories = [
  { id: "all", label: "Everything" },
  { id: "groceries", label: "Groceries" },
  { id: "electronics", label: "Pre-owned electronics" },
  { id: "automobiles", label: "Automobiles" }
];

const categoryLabels = {
  groceries: "Grocery",
  electronics: "Pre-owned electronics",
  automobiles: "Automobiles"
};

const previewCategories = new Set(["groceries", "automobiles"]);

function MarketplacePage() {
  const [context, setContext] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [selectedState, setSelectedState] = useState(
    new URLSearchParams(window.location.search).get("state") || ""
  );
  const [activeCategory, setActiveCategory] = useState(() => {
    const preview = new URLSearchParams(window.location.search).get("preview");
    return previewCategories.has(preview) ? preview : "all";
  });
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    const query = selectedState
      ? `?state=${encodeURIComponent(selectedState)}`
      : "";

    setHasError(false);
    fetch(`/api/context${query}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Context request failed: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        if (active) {
          setContext(data);
          const url = new URL(window.location.href);
          if (selectedState) {
            url.searchParams.set("state", selectedState);
          } else {
            url.searchParams.delete("state");
          }
          window.history.replaceState({}, "", url);
        }
      })
      .catch((error) => {
        console.error(error);
        if (active) {
          setHasError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedState]);

  const visibleProducts = useMemo(
    () =>
      activeCategory === "all"
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory]
  );

  const isPreviewMode = previewCategories.has(
    new URLSearchParams(window.location.search).get("preview")
  );

  if (!context) {
    return (
      <main className="loading-page" aria-live="polite">
        <p>
          {hasError
            ? "Unable to load the page. Please refresh to try again."
            : "Loading marketplace…"}
        </p>
      </main>
    );
  }

  const { state, userAgent, availableStates } = context;

  return (
    <div className="storefront">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Common Ground home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>common<span className="brand-light">ground</span></span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#catalog">Shop</a>
          <a href="#about">About</a>
        </nav>
        <div className="header-actions">
          <label className="location-select" htmlFor="state">
            <span aria-hidden="true">⌖</span>
            <select
              id="state"
              value={selectedState}
              onChange={(event) => setSelectedState(event.target.value)}
              aria-label="Preview a delivery state"
            >
              <option value="">Choose delivery state</option>
              {availableStates.map((availableState) => (
                <option key={availableState.code} value={availableState.code}>
                  {availableState.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="cart-button"
            type="button"
            aria-label={`Demo basket, ${cartCount} items`}
          >
            Basket <span>{cartCount}</span>
          </button>
        </div>
      </header>

      <main>
        {isPreviewMode && (
          <aside className="preview-banner" aria-label="Local design preview">
            <div>
              <strong>
                Design preview: {activeCategory === "automobiles" ? "Automobiles" : "Groceries"}
              </strong>
              <span>Selected explicitly for testing; not based on device or User-Agent.</span>
            </div>
            <nav aria-label="Preview another catalog">
              <a href="/?preview=groceries">Groceries</a>
              <a href="/?preview=automobiles">Automobiles</a>
              <a href="/">Exit</a>
            </nav>
          </aside>
        )}

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Good finds, shared locally</p>
            <h1 id="hero-title">A little more good in your everyday.</h1>
            <p className="hero-description">
              Shop fresh everyday groceries and carefully checked pre-owned
              electronics, all in one neighborhood marketplace.
            </p>
            <a className="primary-link" href="#catalog">
              Explore the collection <span aria-hidden="true">→</span>
            </a>
            <p className="hero-note">One honest catalog for every shopper and search engine.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-sun" />
            <div className="hero-item hero-item--produce">🥑</div>
            <div className="hero-item hero-item--headphones">🎧</div>
            <div className="hero-item hero-item--flowers">🌼</div>
            <span className="hero-art-caption">Everyday, reimagined.</span>
          </div>
        </section>

        <section className="mobile-quick-shop" aria-labelledby="quick-shop-title">
          <div>
            <p className="eyebrow">Made for a quick browse</p>
            <h2 id="quick-shop-title">What are you looking for?</h2>
          </div>
          <button
            onClick={() => {
              setActiveCategory("groceries");
              const url = new URL(window.location.href);
              url.searchParams.set("preview", "groceries");
              window.history.replaceState({}, "", url);
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🥬</span>
            <span><strong>Fresh groceries</strong><small>Everyday essentials</small></span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>
          <button
            onClick={() => {
              setActiveCategory("electronics");
              const url = new URL(window.location.href);
              url.searchParams.delete("preview");
              window.history.replaceState({}, "", url);
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🎧</span>
            <span><strong>Pre-owned tech</strong><small>Checked and clearly listed</small></span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>
          <button
            onClick={() => {
              setActiveCategory("automobiles");
              const url = new URL(window.location.href);
              url.searchParams.set("preview", "automobiles");
              window.history.replaceState({}, "", url);
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🚲</span>
            <span><strong>Automobiles</strong><small>Vehicles and travel essentials</small></span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>
        </section>

        <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">The neighborhood edit</p>
              <h2 id="catalog-title">
                {activeCategory === "all"
                  ? "Good things to find"
                  : activeCategory === "automobiles"
                    ? "Automobiles and travel"
                    : activeCategory === "groceries"
                      ? "Fresh groceries"
                      : "Pre-owned electronics"}
              </h2>
            </div>
            <p className="device-profile">
              Layout profile: <strong>{userAgent.type}</strong>
            </p>
          </div>

          <div className="category-tabs" role="group" aria-label="Filter products by category">
            {categories.map((category) => (
              <button
                key={category.id}
                className={
                  activeCategory === category.id
                    ? "category-tab is-active"
                    : "category-tab"
                }
                type="button"
                aria-pressed={activeCategory === category.id}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.label}
              </button>
            ))}
          </div>

          <p className="mobile-scroll-hint">
            Swipe to browse all products <span aria-hidden="true">→</span>
          </p>
          <div className="product-grid" aria-label="Product listings">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={`product-visual tone-${product.tone}`} aria-hidden="true">
                  <span>{product.visual}</span>
                  <span className="product-condition">{product.condition}</span>
                </div>
                <div className="product-info">
                  <div>
                    <p className="product-category">
                      {categoryLabels[product.category]}
                    </p>
                    <h3>{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                  </div>
                  <div className="product-purchase">
                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                    <button
                      type="button"
                      className="add-button"
                      aria-label={`Add ${product.name} to demo basket`}
                      onClick={() => setCartCount((count) => count + 1)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-strip" id="about">
          <span className="about-icon" aria-hidden="true">✳</span>
          <div>
            <h2>Thoughtful shopping, no surprises.</h2>
            <p>
              Pre-owned items are clearly labeled. Product details and prices are
              sample demo content.
            </p>
          </div>
          {state && <span className="delivery-state">Previewing {state.name}</span>}
        </section>
      </main>

      <footer className="site-footer">
        <span>© 2026 Common Ground demo</span>
        <span>Same products and details for every visitor.</span>
      </footer>
    </div>
  );
}

// ============================================================
// DEVICE-BASED PARTITIONING FOR THE SAME URL
// ============================================================
// This component is the single decision point:
//
//   Mobile User-Agent  -> RoomRentalApp (separate mobile website)
//   Desktop User-Agent -> MarketplacePage (existing desktop website)
//
// The pathname does not change. For example, both devices can visit:
//   http://localhost:5173/home
//
// This is client-side User-Agent selection. It selects the React app
// after Vite has delivered the frontend; it is not server-side routing.
// ============================================================



function isMobileDevice() {
  return navigator.userAgentData?.mobile ??
    /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i
      .test(navigator.userAgent);
}

export default function App() {
  const [context, setContext] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/context", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Location detection failed");
        }
        return response.json();
      })
      .then(setContext)
      .catch((err) => setError(err.message));
  }, []);

  // Preserve your existing automobiles route
  if (window.location.pathname === "/automobiles") {
    return <AutomobilesPage />;
  }

  if (error) {
    return <div>Unable to detect location: {error}</div>;
  }

  if (!context) {
    return <div>Detecting location...</div>;
  }

  const isMobile = isMobileDevice();

  const state = String(context.state || "")
    .trim()
    .toLowerCase();

  const isAPorTelangana =
    state === "andhra pradesh" ||
    state === "telangana" ||
    state === "ap" ||
    state === "tg";

  // Your intended routing rules
  const showRoomNest = isAPorTelangana
    ? isMobile
    : !isMobile;

  const selectedApp = showRoomNest
    ? "RoomNest"
    : "CommonGround";

  return (
    <>
      <div className="regional-notice">
        Location: {context.state || "Outside AP/Telangana"},
        {context.country || "Unknown"}

        Device: {isMobile ? "Mobile" : "Desktop"}

        Experience: {selectedApp}
      </div>

      {showRoomNest
        ? <RoomRentalApp />
        : <MarketplacePage />}
    </>
  );
}
