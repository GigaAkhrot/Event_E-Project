
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ExhibitionExplore.css";

const API_URL = "http://localhost:5000/expos";

const zones = ["All Zones", "A", "B", "C"];

const placeholderBooths = [
  { id: "A01", zone: "A", name: "Booth A01" },
  { id: "A02", zone: "A", name: "Booth A02" },
  { id: "A03", zone: "A", name: "Booth A03" },
  { id: "A04", zone: "A", name: "Booth A04" },
  { id: "B01", zone: "B", name: "Booth B01" },
  { id: "B02", zone: "B", name: "Booth B02" },
  { id: "B03", zone: "B", name: "Booth B03" },
  { id: "B04", zone: "B", name: "Booth B04" },
  { id: "C01", zone: "C", name: "Booth C01" },
  { id: "C02", zone: "C", name: "Booth C02" },
  { id: "C03", zone: "C", name: "Booth C03" },
  { id: "C04", zone: "C", name: "Booth C04" },
];

function ExhibitionExplore() {
  const { expoId } = useParams();
  const navigate = useNavigate();

  const [expo, setExpo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeZone, setActiveZone] = useState("All Zones");
  const [view, setView] = useState("map");
  const [selectedBooth, setSelectedBooth] = useState(null);

  useEffect(() => {
    const fetchExpo = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/${expoId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load exhibition.");
        }

        setExpo(data.expo);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchExpo();
  }, [expoId]);

  if (loading) {
    return (
      <div className="explore-state">
        <div className="explore-spinner" />
        <p>Preparing your exhibition...</p>
      </div>
    );
  }

  if (error || !expo) {
    return (
      <div className="explore-state">
        <h2>Exhibition unavailable</h2>
        <p>{error || "We couldn't find this exhibition."}</p>
        <button onClick={() => navigate("/events")}>
          Back to Events
        </button>
      </div>
    );
  }

  const startDate = expo.startDate
    ? new Date(expo.startDate).toLocaleDateString()
    : "Date to be announced";

  const endDate = expo.endDate
    ? new Date(expo.endDate).toLocaleDateString()
    : "";

  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    expo.location || ""
  )}`;

  const filteredBooths =
    activeZone === "All Zones"
      ? placeholderBooths
      : placeholderBooths.filter((booth) => booth.zone === activeZone);

  const handleEntryPass = () => {
    alert("Attendee Entry Pass registration will be connected here.");
  };

  return (
    <main className="exhibition-explore">

      {/* EVENT HERO */}
      <section className="explore-hero">
        <div className="explore-hero-overlay" />

        <div className="explore-topbar">
          <div className="explore-brand">
            <img src="/transparentBgLogo.png" alt="EventSphere" />
            <div>
              <strong>EventSphere</strong>
              <small>EXHIBITION EXPERIENCE</small>
            </div>
          </div>

          <button
            className="back-events-btn"
            onClick={() => navigate("/events")}
          >
            ← Back to Events
          </button>
        </div>

        <div className="explore-hero-content">
          <div className="explore-badges">
            <span className="theme-badge">
              {expo.theme || "Exhibition"}
            </span>

            <span className={`status-badge ${expo.status?.toLowerCase() || ""}`}>
              {expo.status || "Upcoming"}
            </span>
          </div>

          <h1>{expo.title}</h1>

          <p className="explore-description">
            {expo.description || "Discover the exhibitors, innovations and experiences waiting for you."}
          </p>

          <div className="explore-event-info">
            <span>
              <span className="info-icon">◷</span>
              {startDate}{endDate ? ` – ${endDate}` : ""}
            </span>

            <a href={mapLink} target="_blank" rel="noreferrer">
              <span className="info-icon">⌖</span>
              {expo.location || "Location to be announced"} ↗
            </a>
          </div>

          <button
            className="entry-pass-btn"
            disabled={!expo.registrationOpen}
            onClick={handleEntryPass}
          >
            {expo.registrationOpen
              ? "Get Attendee Entry Pass ↗"
              : "Registration Currently Closed"}
          </button>
        </div>

        <div className="hero-bottom-label">
          <span className="hero-line" />
          YOUR NEXT DISCOVERY STARTS HERE
        </div>
      </section>

      {/* EXHIBITION AREA */}
      <section className="explore-booths">

        <div className="booths-heading">
          <div>
            <span className="section-eyebrow">THE EXHIBITION FLOOR</span>
            <h2>Explore Exhibitors & Booths</h2>
            <p>
              Navigate the exhibition, discover companies and explore what
              they have to offer.
            </p>
          </div>

          <div className="exhibitor-count">
            <span className="count-icon">✦</span>
            <div>
              <strong>--</strong>
              <small>EXHIBITORS</small>
            </div>
          </div>
        </div>

        {/* MAP CONTROLS */}
        <div className="exhibition-toolbar">
          <div className="zone-tabs">
            {zones.map((zone) => (
              <button
                key={zone}
                className={activeZone === zone ? "active" : ""}
                onClick={() => setActiveZone(zone)}
              >
                {zone === "All Zones" ? zone : `Zone ${zone}`}
              </button>
            ))}
          </div>

          <div className="view-switch">
            <button
              className={view === "map" ? "active" : ""}
              onClick={() => setView("map")}
            >
              ▦ Floor Map
            </button>
            <button
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
            >
              ☷ Company List
            </button>
          </div>
        </div>

        {/* FLOOR MAP */}
        {view === "map" && (
          <div className="floor-map-card">
            <div className="map-heading">
              <div>
                <span className="section-eyebrow">INTERACTIVE FLOOR PLAN</span>
                <h3>Exhibition Hall</h3>
              </div>

              <div className="map-legend">
                <span><i className="legend-available" /> Available</span>
                <span><i className="legend-booked" /> Exhibitor</span>
                <span><i className="legend-selected" /> Selected</span>
              </div>
            </div>

            <div className="floor-map">
              <div className="map-side-label">EXHIBITION HALL</div>

              <div className="map-stage">
                <span>✦</span>
                <strong>MAIN STAGE</strong>
                <small>Presentations · Live Sessions · Events</small>
              </div>

              <div className="map-zone-labels">
                <span>ZONE A</span>
                <span>ZONE B</span>
                <span>ZONE C</span>
              </div>

              <div className="map-booth-grid">
                {filteredBooths.map((booth) => (
                  <button
                    key={booth.id}
                    className={`map-booth ${
                      selectedBooth?.id === booth.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedBooth(booth)}
                  >
                    <span className="booth-symbol">◇</span>
                    <strong>{booth.id}</strong>
                    <small>Company space</small>
                  </button>
                ))}
              </div>

              <div className="map-aisle">
                <span>MAIN WALKWAY</span>
              </div>

              <div className="map-entrance">
                <span>↓</span>
                <strong>MAIN ENTRANCE</strong>
              </div>

              <div className="map-side-decoration">
                <span>EVENT</span>
                <span>SPHERE</span>
              </div>
            </div>

            <div className="map-footer">
              <span>✦ Select a booth to explore its company details.</span>
              <span>Floor plan preview</span>
            </div>
          </div>
        )}

        {/* COMPANY LIST */}
        {view === "list" && (
          <div className="company-list-card">
            <div className="company-list-heading">
              <span className="section-eyebrow">EXHIBITOR DIRECTORY</span>
              <h3>Meet the Companies</h3>
              <p>Explore the businesses participating in this exhibition.</p>
            </div>

            <div className="company-list-placeholder">
              <div className="placeholder-orbit">✦</div>
              <h4>Company directory will appear here</h4>
              <p>
                Exhibitor names, logos, booth numbers and company information
                will be displayed once the exhibition data is connected.
              </p>
            </div>
          </div>
        )}

        {/* SELECTED COMPANY DETAILS */}
        <section className="selected-company-section">
          <div className="selected-company-heading">
            <div>
              <span className="section-eyebrow">DISCOVER THE EXHIBITORS</span>
              <h3>Inside the Booth</h3>
            </div>
            <span className="details-hint">COMPANY SPOTLIGHT</span>
          </div>

          <div className="company-spotlight">
            <div className="company-visual">
              <div className="company-logo-placeholder">
                {selectedBooth ? "◇" : "✦"}
              </div>
              <span>
                {selectedBooth
                  ? `BOOTH ${selectedBooth.id}`
                  : "COMPANY LOGO"}
              </span>
            </div>

            <div className="company-information">
              <span className="company-zone">
                {selectedBooth
                  ? `ZONE ${selectedBooth.zone} · ${selectedBooth.id}`
                  : "SELECT AN EXHIBITOR"}
              </span>

              <h2>
                {selectedBooth
                  ? "Company Name"
                  : "Your next discovery awaits."}
              </h2>

              <p>
                {selectedBooth
                  ? "Company description and introduction will appear here once exhibitor details are connected."
                  : "Select a booth on the floor map or choose a company from the directory to explore its profile, products and innovations."}
              </p>

              <div className="company-products">
                <div className="products-heading">
                  <strong>Featured Products & Services</strong>
                  <span>EXPLORE</span>
                </div>

                <div className="product-placeholder-grid">
                  <div className="product-placeholder">
                    <span>✧</span>
                    <small>Product 01</small>
                  </div>
                  <div className="product-placeholder">
                    <span>✧</span>
                    <small>Product 02</small>
                  </div>
                  <div className="product-placeholder">
                    <span>✧</span>
                    <small>Product 03</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </section>
    </main>
  );
}

export default ExhibitionExplore;
