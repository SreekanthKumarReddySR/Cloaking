import { useEffect } from "react";
import { products } from "./data/products.js";

export default function AutomobilesPage() {
  const vehicles = products.filter((product) => product.category === "automobiles");

  useEffect(() => {
    document.title = "Garage / Goods | Automotive Collection";
  }, []);

  return (
    <div className="auto-page">
      <header className="auto-header">
        <a className="auto-brand" href="/"><span>G</span> GARAGE / GOODS</a>
        <nav aria-label="Automotive navigation">
          <a href="#inventory">Inventory</a>
          <a href="#about-auto">About</a>
        </nav>
        <a className="auto-header-link" href="/">Back to marketplace</a>
      </header>

      <main>
        <section className="auto-hero" aria-labelledby="auto-title">
          <div className="auto-hero-copy">
            <p className="auto-kicker">LOCAL ROUTE PREVIEW · AUTOMOTIVE</p>
            <h1 id="auto-title">Find your next way forward.</h1>
            <p>
              Practical rides and considered motoring essentials, ready for
              wherever the day takes you.
            </p>
            <a className="auto-cta" href="#inventory">Explore the collection <span aria-hidden="true">↘</span></a>
            <p className="auto-preview-note">
              Separate demo page, opened directly at <code>/automobiles</code>.
              It is not selected by device or User-Agent.
            </p>
          </div>
          <div className="auto-hero-visual" aria-hidden="true">
            <div className="auto-orbit auto-orbit--one" />
            <div className="auto-orbit auto-orbit--two" />
            <div className="auto-vehicle-emoji">🚙</div>
            <span className="auto-visual-label">TAKE THE SCENIC ROUTE</span>
          </div>
        </section>

        <section className="auto-inventory" id="inventory" aria-labelledby="inventory-title">
          <div className="auto-section-heading">
            <div>
              <p className="auto-kicker">THE CURRENT LINEUP</p>
              <h2 id="inventory-title">Made to move</h2>
            </div>
            <p>Sample listings · INR</p>
          </div>
          <div className="auto-cards">
            {vehicles.map((vehicle, index) => (
              <article className="auto-card" key={vehicle.id}>
                <div className={`auto-card-art auto-card-art--${index + 1}`} aria-hidden="true">
                  <span>{vehicle.visual}</span>
                  <small>{vehicle.condition}</small>
                </div>
                <div className="auto-card-copy">
                  <p className="auto-card-type">GARAGE / GOODS SELECT</p>
                  <h3>{vehicle.name}</h3>
                  <p>{vehicle.description}</p>
                  <div className="auto-card-bottom">
                    <strong>₹{vehicle.price.toLocaleString("en-IN")}</strong>
                    <button type="button" aria-label={`Save ${vehicle.name} to your shortlist`}>
                      Save <span aria-hidden="true">＋</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="auto-about" id="about-auto">
          <span aria-hidden="true">✳</span>
          <div>
            <p className="auto-kicker">GOOD TO KNOW</p>
            <h2>A small, thoughtful collection.</h2>
            <p>Demo listings only. No checkout, booking, or payment is available.</p>
          </div>
          <a href="/">Visit the main marketplace <span aria-hidden="true">→</span></a>
        </section>
      </main>
      <footer className="auto-footer">
        <span>GARAGE / GOODS</span>
        <span>Independent automotive page preview</span>
      </footer>
    </div>
  );
}
