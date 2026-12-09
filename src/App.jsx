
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

// --------------------------------------------------
// COMMON GROUND MARKETPLACE
// --------------------------------------------------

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

  // Fetch marketplace context and selected delivery state
  useEffect(() => {
    let active = true;

    const query = selectedState
      ? `?state=${encodeURIComponent(selectedState)}`
      : "";

    setHasError(false);

    fetch(`/api/context${query}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || `Context request failed: ${response.status}`
          );
        }

        return data;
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
        console.error("Marketplace context error:", error);

        if (active) {
          setHasError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedState]);

  // Filter products
  const visibleProducts = useMemo(
    () =>
      activeCategory === "all"
        ? products
        : products.filter(
            (product) => product.category === activeCategory
          ),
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
          <span>
            common<span className="brand-light">ground</span>
          </span>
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
                <option
                  key={availableState.code}
                  value={availableState.code}
                >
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
          <aside
            className="preview-banner"
            aria-label="Local design preview"
          >
            <div>
              <strong>
                Design preview:{" "}
                {activeCategory === "automobiles"
                  ? "Automobiles"
                  : "Groceries"}
              </strong>

              <span>
                Selected explicitly for testing; not based on device or User-Agent.
              </span>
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

            <h1 id="hero-title">
              A little more good in your everyday.
            </h1>

            <p className="hero-description">
              Shop fresh everyday groceries and carefully checked pre-owned
              electronics, all in one neighborhood marketplace.
            </p>

            <a className="primary-link" href="#catalog">
              Explore the collection <span aria-hidden="true">→</span>
            </a>

            <p className="hero-note">
              One honest catalog for every shopper and search engine.
            </p>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-sun" />
            <div className="hero-item hero-item--produce">🥑</div>
            <div className="hero-item hero-item--headphones">🎧</div>
            <div className="hero-item hero-item--flowers">🌼</div>
            <span className="hero-art-caption">
              Everyday, reimagined.
            </span>
          </div>
        </section>

        <section
          className="mobile-quick-shop"
          aria-labelledby="quick-shop-title"
        >
          <div>
            <p className="eyebrow">Made for a quick browse</p>
            <h2 id="quick-shop-title">
              What are you looking for?
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveCategory("groceries");

              const url = new URL(window.location.href);
              url.searchParams.set("preview", "groceries");
              window.history.replaceState({}, "", url);

              document
                .getElementById("catalog")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🥬</span>
            <span>
              <strong>Fresh groceries</strong>
              <small>Everyday essentials</small>
            </span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>

          <button
            onClick={() => {
              setActiveCategory("electronics");

              const url = new URL(window.location.href);
              url.searchParams.delete("preview");
              window.history.replaceState({}, "", url);

              document
                .getElementById("catalog")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🎧</span>
            <span>
              <strong>Pre-owned tech</strong>
              <small>Checked and clearly listed</small>
            </span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>

          <button
            onClick={() => {
              setActiveCategory("automobiles");

              const url = new URL(window.location.href);
              url.searchParams.set("preview", "automobiles");
              window.history.replaceState({}, "", url);

              document
                .getElementById("catalog")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            type="button"
          >
            <span aria-hidden="true">🚲</span>
            <span>
              <strong>Automobiles</strong>
              <small>Vehicles and travel essentials</small>
            </span>
            <span className="quick-shop-arrow" aria-hidden="true">→</span>
          </button>
        </section>

        <section
          className="catalog-section"
          id="catalog"
          aria-labelledby="catalog-title"
        >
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

          <div
            className="category-tabs"
            role="group"
            aria-label="Filter products by category"
          >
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
            Swipe to browse all products{" "}
            <span aria-hidden="true">→</span>
          </p>

          <div className="product-grid" aria-label="Product listings">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div
                  className={`product-visual tone-${product.tone}`}
                  aria-hidden="true"
                >
                  <span>{product.visual}</span>
                  <span className="product-condition">
                    {product.condition}
                  </span>
                </div>

                <div className="product-info">
                  <div>
                    <p className="product-category">
                      {categoryLabels[product.category]}
                    </p>

                    <h3>{product.name}</h3>

                    <p className="product-description">
                      {product.description}
                    </p>
                  </div>

                  <div className="product-purchase">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    <button
                      type="button"
                      className="add-button"
                      aria-label={`Add ${product.name} to demo basket`}
                      onClick={() =>
                        setCartCount((count) => count + 1)
                      }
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

          {state && (
            <span className="delivery-state">
              Previewing {state.name}
            </span>
          )}
        </section>

      </main>

      <footer className="site-footer">
        <span>© 2026 Common Ground demo</span>
        <span>Same products and details for every visitor.</span>
      </footer>

    </div>
  );
}

// --------------------------------------------------
// DEVICE DETECTION
// --------------------------------------------------

function isMobileDevice() {
  const userAgent = navigator.userAgent || "";

  return /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    userAgent
  );
}

// --------------------------------------------------
// MAIN APP: COUNTRY + DEVICE ROUTING
// --------------------------------------------------


export default function App() {
  const [visitorContext, setVisitorContext] = useState(null);
  const [hasError, setHasError] = useState(false);

  // Fetch country information from Express API
  useEffect(() => {
    // No need to detect country for the automobiles page
    if (window.location.pathname === "/automobiles") {
      return;
    }

    let active = true;
    let requestId = 0;
    let controller = null;

    const fetchVisitorContext = async () => {
      const currentRequest = ++requestId;

      // Cancel an older request if one is still running
      if (controller) {
        controller.abort();
      }

      controller = new AbortController();

      try {
        const response = await fetch(
          `/api/context?t=${Date.now()}`,
          {
            cache: "no-store",
            signal: controller.signal
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || `Context request failed: ${response.status}`
          );
        }

        console.log("Updated visitor context:", data);

        if (active && currentRequest === requestId) {
          setVisitorContext(data);
          setHasError(false);
        }
      } catch (error) {
        // Ignore requests cancelled because a newer request started
        if (error.name === "AbortError") {
          return;
        }

        console.error("Visitor context detection failed:", error);

        if (active && currentRequest === requestId) {
          setHasError(true);
        }
      }
    };

    // 1. Initial country detection
    fetchVisitorContext();

    // 2. Detect changes when returning to the browser
    window.addEventListener("focus", fetchVisitorContext);

    // 3. Detect changes when the tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchVisitorContext();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // 4. Periodically check for VPN/IP country changes
    const intervalId = setInterval(fetchVisitorContext, 15000);

    return () => {
      active = false;

      clearInterval(intervalId);

      window.removeEventListener("focus", fetchVisitorContext);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      if (controller) {
        controller.abort();
      }
    };
  }, []);

  // Preserve the existing automobiles route.
  // This check must be AFTER useEffect.
  if (window.location.pathname === "/automobiles") {
    return <AutomobilesPage />;
  }

  // Loading / error handling
  if (!visitorContext) {
    return (
      <main className="loading-page" aria-live="polite">
        <p>
          {hasError
            ? "Unable to detect visitor country. Please refresh and try again."
            : "Detecting visitor location and device…"}
        </p>
      </main>
    );
  }

  // Country detection
  const countryCode = String(
    visitorContext.countryCode || ""
  ).trim().toUpperCase();

  // Do not assume an unknown country is outside India
  if (!countryCode || countryCode === "XX" || countryCode === "T1") {
    return (
      <main className="loading-page" aria-live="polite">
        <p>Unable to determine visitor country. Please try again.</p>
      </main>
    );
  }

  const isIndia = countryCode === "IN";

  // Device detection
  const isMobile = isMobileDevice();

  console.log("Application routing:", {
    country: visitorContext.country,
    countryCode,
    device: isMobile ? "Mobile" : "Desktop",
    application: isIndia === isMobile ? "RoomNest" : "CommonGround"
  });

  // India + Mobile       -> RoomNest
  // India + Desktop      -> CommonGround
  // Outside India + Mobile  -> CommonGround
  // Outside India + Desktop -> RoomNest

  const showRoomNest = isIndia === isMobile;

  return showRoomNest
    ? <RoomRentalApp />
    : <MarketplacePage />;
}

