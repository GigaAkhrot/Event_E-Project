
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  Ticket,
  LayoutGrid,
  List,
  ArrowLeft,
  Globe,
  Building2,
  Sparkles,
  Clock,
} from "lucide-react";
import "./ExhibitionExplore.css";

const API_URL = "http://localhost:5000";

function ExhibitionExplore() {
  const { expoId } = useParams();
  const navigate = useNavigate();

  const [expo, setExpo] = useState(null);
  const [booths, setBooths] = useState([]);
  const [selectedBooth, setSelectedBooth] = useState(null);

  const [loading, setLoading] = useState(true);
  const [boothLoading, setBoothLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeZone, setActiveZone] = useState("All Zones");
  const [view, setView] = useState("map");

  // Get company information from a booth
  const getCompanyInfo = (booth) => {
    const details = booth?.boothDetails || {};
    const company = booth?.companyProfile || {};
    const exhibitor =
      typeof booth?.exhibitorId === "object"
        ? booth.exhibitorId
        : {};

    return {
      name:
        booth?.companyName ||
        details.companyName ||
        company.companyName ||
        exhibitor.companyName ||
        exhibitor.name ||
        "Exhibitor",

      description:
        booth?.description ||
        details.description ||
        company.description ||
        exhibitor.description ||
        "This exhibitor has not added a company description yet.",

      industry:
        booth?.industry ||
        details.industry ||
        company.industry ||
        booth?.businessCategory ||
        "Exhibitor",

      website:
        booth?.website ||
        details.website ||
        company.website ||
        "",

      image:
        booth?.companyLogo ||
        booth?.logo ||
        booth?.companyImage ||
        booth?.image ||
        details.companyLogo ||
        company.companyLogo ||
        company.logo ||
        company.image ||
        "",

      products:
        booth?.products ||
        details.products ||
        company.products ||
        [],
    };
  };

  // Fetch exhibition information
  useEffect(() => {
    const fetchExpo = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/expos/${expoId}`);

        if (!response.ok) {
          throw new Error("Could not load this exhibition.");
        }

        const data = await response.json();
        setExpo(data.expo || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchExpo();
  }, [expoId]);

  // Fetch booths belonging to this exhibition
  useEffect(() => {
    const fetchBooths = async () => {
      try {
        setBoothLoading(true);

        const response = await fetch(
          `${API_URL}/booth/expo/${expoId}`
        );

        if (!response.ok) {
          throw new Error("Could not load exhibition booths.");
        }

        const data = await response.json();

        const boothList = Array.isArray(data)
          ? data
          : data.booths || data.data || [];

        // Visitors only see booked booths
        const bookedBooths = boothList.filter(
          (booth) => booth.status?.toLowerCase() === "booked"
        );

        const formattedBooths = bookedBooths.map((booth) => ({
          ...booth,
          id: booth._id,
          company: getCompanyInfo(booth),
        }));

        setBooths(formattedBooths);
      } catch (err) {
        console.error(err);
        setBooths([]);
      } finally {
        setBoothLoading(false);
      }
    };

    fetchBooths();
  }, [expoId]);

  // Build zone tabs from the actual booked booths
  const zones = useMemo(() => {
    const boothZones = [
      ...new Set(booths.map((booth) => booth.zone).filter(Boolean)),
    ];

    return ["All Zones", ...boothZones];
  }, [booths]);

  // Filter booths by selected zone
  const filteredBooths = useMemo(() => {
    if (activeZone === "All Zones") return booths;

    return booths.filter((booth) => booth.zone === activeZone);
  }, [booths, activeZone]);

  // Select first available booth when booths load
  useEffect(() => {
    if (booths.length > 0 && !selectedBooth) {
      setSelectedBooth(booths[0]);
    }
  }, [booths, selectedBooth]);

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Date not announced";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="explore-loading">
        <div className="explore-spinner"></div>
        <p>Preparing your exhibition...</p>
      </div>
    );
  }

  if (error || !expo) {
    return (
      <div className="explore-error">
        <h2>Exhibition unavailable</h2>
        <p>{error || "We couldn't find this exhibition."}</p>
        <button onClick={() => navigate("/events")}>
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="exhibition-explore-page">

      {/* EXHIBITION OVERVIEW */}
      <section
        className="explore-hero"
        style={
          expo.coverImage
            ? {
                backgroundImage: `linear-gradient(
                  90deg,
                  rgba(10, 10, 20, 0.96),
                  rgba(10, 10, 20, 0.72),
                  rgba(10, 10, 20, 0.45)
                ), url(${expo.coverImage})`,
              }
            : {}
        }
      >
        <div className="explore-hero-content">

          <div className="explore-hero-top">
            <span className="explore-theme-badge">
              <Sparkles size={14} />
              {expo.theme || "Featured Exhibition"}
            </span>

            <span className={`explore-status ${expo.status?.toLowerCase()}`}>
              {expo.status || "Upcoming"}
            </span>
          </div>

          <h1>{expo.title}</h1>

          <p className="explore-description">
            {expo.description ||
              "Explore this exhibition and discover its exhibitors."}
          </p>

          <div className="explore-event-info">
            <div>
              <CalendarDays size={18} />
              <span>
                {formatDate(expo.startDate)} - {formatDate(expo.endDate)}
              </span>
            </div>

            <div>
              <MapPin size={18} />
              <span>{expo.location || "Location not announced"}</span>
            </div>

            <div>
              <Building2 size={18} />
              <span>{booths.length} booked exhibitors</span>
            </div>
          </div>

          {expo.location && (
            <a
              className="explore-map-link"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                expo.location
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              View Location on Map <Globe size={15} />
            </a>
          )}

          {/* ENTRY PASS + EXHIBITION SCHEDULE */}
          <div className="explore-hero-buttons">
            <button
              className="entry-pass-button"
              disabled={!expo.registrationOpen}
              onClick={() => navigate(`/events/${expo._id}/register`)}
            >
              <Ticket size={18} />
              {expo.registrationOpen
                ? "Get Free Entry Pass"
                : "Registration Closed"}
            </button>

            <button
             className="entry-pass-button"
              onClick={() =>
                navigate(`/events/${expo._id}/schedule`)
              }
            >
              <Clock size={18} />
              View Exhibition Schedule
            </button>
          </div>

        </div>
      </section>

      {/* EXHIBITOR DISCOVERY */}
      <section className="explore-booths-section">

        <div className="explore-section-heading">
          <div>
            <span className="explore-eyebrow">DISCOVER THE EXHIBITORS</span>
            <h2>Explore the Exhibition</h2>
            <p>Find companies, explore their booths and see what they offer.</p>
          </div>

          <div className="explore-view-toggle">
            <button
              className={view === "map" ? "active" : ""}
              onClick={() => setView("map")}
            >
              <LayoutGrid size={17} />
              Floor Map
            </button>

            <button
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
            >
              <List size={17} />
              Company List
            </button>
          </div>
        </div>

        {/* ZONE FILTERS */}
        <div className="explore-zone-tabs">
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

        {boothLoading ? (
          <div className="explore-empty">
            Loading exhibitors...
          </div>
        ) : booths.length === 0 ? (
          <div className="explore-empty">
            <Building2 size={35} />
            <h3>No booked booths yet</h3>
            <p>
              Approved exhibitors will appear here once their booths are booked.
            </p>
          </div>
        ) : filteredBooths.length === 0 ? (
          <div className="explore-empty">
            No booked booths in this zone.
          </div>
        ) : view === "map" ? (

          /* FLOOR MAP */
          <div className="explore-floor-layout">

            <div className="floor-map">
              <div className="floor-map-top">
                <span>EXHIBITION FLOOR</span>
                <span>{filteredBooths.length} BOOTHS</span>
              </div>

              <div className="floor-stage">
                <Sparkles size={18} />
                MAIN STAGE
              </div>

              <div className="floor-booths-grid">
                {filteredBooths.map((booth) => (
                  <button
                    key={booth.id}
                    className={`floor-booth ${
                      selectedBooth?.id === booth.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedBooth(booth)}
                  >
                    <span className="floor-booth-number">
                      {booth.boothNumber || "Booth"}
                    </span>
                    <span className="floor-booth-company">
                      {booth.company.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="floor-entrance">
                ↓ MAIN ENTRANCE ↓
              </div>
            </div>

            {/* SELECTED COMPANY PREVIEW */}
            <div className="floor-selected-company">
              {selectedBooth && (
                <>
                  <span className="explore-eyebrow">SELECTED EXHIBITOR</span>

                  <h3>{selectedBooth.company.name}</h3>

                  <p>{selectedBooth.company.description}</p>

                  <div className="selected-booth-meta">
                    <span>
                      Booth {selectedBooth.boothNumber || "N/A"}
                    </span>
                    <span>
                      Zone {selectedBooth.zone || "N/A"}
                    </span>
                  </div>

                  <button
                    className="view-company-button"
                    onClick={() => {
                      document
                        .getElementById("inside-the-booth")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Explore This Booth ↗
                  </button>
                </>
              )}
            </div>

          </div>

        ) : (

          /* COMPANY DIRECTORY */
          <div className="company-directory-grid">
            {filteredBooths.map((booth) => (
              <button
                key={booth.id}
                className={`company-directory-card ${
                  selectedBooth?.id === booth.id ? "selected" : ""
                }`}
                onClick={() => {
                  setSelectedBooth(booth);
                  document
                    .getElementById("inside-the-booth")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <div className="directory-image">
                  {booth.company.image ? (
                    <img
                      src={booth.company.image}
                      alt={booth.company.name}
                    />
                  ) : (
                    <Building2 size={30} />
                  )}
                </div>

                <div className="directory-information">
                  <span>BOOTH {booth.boothNumber || "N/A"}</span>
                  <h4>{booth.company.name}</h4>
                  <p>{booth.company.industry}</p>
                </div>
              </button>
            ))}
          </div>
        )}

      </section>

      {/* INSIDE THE SELECTED COMPANY'S BOOTH */}
      <section className="inside-booth-section" id="inside-the-booth">

        <div className="inside-booth-heading">
          <span className="explore-eyebrow">MEET THE EXHIBITOR</span>
          <h2>Inside the Booth</h2>
          <p>Get to know the company behind the booth.</p>
        </div>

        {selectedBooth ? (
          <div className="inside-booth-card">

            <div className="inside-booth-image">
              {selectedBooth.company.image ? (
                <img
                  src={selectedBooth.company.image}
                  alt={selectedBooth.company.name}
                />
              ) : (
                <div className="company-image-placeholder">
                  <Building2 size={55} />
                  <span>Company Image</span>
                </div>
              )}
            </div>

            <div className="inside-booth-details">

              <div className="inside-booth-meta">
                <span>{selectedBooth.company.industry}</span>
                <span>
                  Booth {selectedBooth.boothNumber || "N/A"}
                </span>
              </div>

              <h3>{selectedBooth.company.name}</h3>

              <p>{selectedBooth.company.description}</p>

              {selectedBooth.company.website && (
                <a
                  href={
                    selectedBooth.company.website.startsWith("http")
                      ? selectedBooth.company.website
                      : `https://${selectedBooth.company.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="company-website"
                >
                  Visit Company Website <Globe size={15} />
                </a>
              )}

              {selectedBooth.company.products?.length > 0 && (
                <div className="company-products">
                  <h4>Products & Services</h4>

                  <div className="company-products-grid">
                    {selectedBooth.company.products.map((product, index) => (
                      <div className="company-product" key={index}>
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name || "Product"}
                          />
                        )}
                        <span>
                          {product.name || product.title || "Product"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="explore-empty">
            Select a company from the floor map or company list to explore its booth.
          </div>
        )}

      </section>

      {/* BACK BUTTON AT THE BOTTOM */}
      <div className="explore-bottom-back">
        <button
          className="back-events-btn"
          onClick={() => navigate("/events")}
        >
          <ArrowLeft size={17} />
          Back to Events
        </button>
      </div>

    </div>
  );
}

export default ExhibitionExplore;
