
import { useEffect, useState } from "react";
import axios from "axios";
import { Search, MapPin, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./pages.css";
import { useAlert } from "../AlertContext";
import cosmicBg from "../assets/cosmic.jpg";

const API_URL = "http://localhost:5000";

function Events() {
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("default");
  const [saved, setSaved] = useState([]);

  // Fetch real exhibitions from MongoDB
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_URL}/expos`);

        const publicEvents = (response.data.expos || []).filter(
          (event) => event.status !== "Draft"
        );

        setEvents(publicEvents);
      } catch (err) {
        setError("Could not load exhibitions. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Format exhibition dates
  const formatDate = (date) => {
    if (!date) return "Date not announced";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get categories
  const categories = [
    "All Categories",
    ...new Set(
      events
        .map((event) => event.theme)
        .filter((theme) => theme && theme.trim() !== "")
    ),
  ];

  // Filter and sort exhibitions
  const filteredEvents = events
    .filter((event) => {
      const matchesSearch =
        event.title?.toLowerCase().includes(search.toLowerCase()) ||
        event.location?.toLowerCase().includes(search.toLowerCase()) ||
        event.theme?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" || event.theme === category;

      const matchesStatus =
        status === "All" ||
        (status === "Saved"
          ? saved.includes(event._id)
          : event.status === status);

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "za") return b.title.localeCompare(a.title);
      return 0;
    });

  // Save / unsave exhibition
  const toggleSaved = (id) => {
    setSaved((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <main
      className="home-page events-page"
      style={{ "--cosmic-bg": `url("${cosmicBg}")` }}
    >
      <div className="homepage-bubbles" aria-hidden="true">
        <span style={{ "--bubble-left": "8%", "--bubble-size": "8px", "--bubble-duration": "26s", "--bubble-delay": "-5s" }} />
        <span style={{ "--bubble-left": "22%", "--bubble-size": "11px", "--bubble-duration": "31s", "--bubble-delay": "-14s" }} />
        <span style={{ "--bubble-left": "38%", "--bubble-size": "6px", "--bubble-duration": "24s", "--bubble-delay": "-9s" }} />
        <span style={{ "--bubble-left": "55%", "--bubble-size": "10px", "--bubble-duration": "29s", "--bubble-delay": "-19s" }} />
        <span style={{ "--bubble-left": "72%", "--bubble-size": "7px", "--bubble-duration": "25s", "--bubble-delay": "-11s" }} />
        <span style={{ "--bubble-left": "89%", "--bubble-size": "11px", "--bubble-duration": "30s", "--bubble-delay": "-4s" }} />
      </div>

      {/* HERO SECTION */}
      <section className="events-hero">
        <p className="events-eyebrow">THE EVENTSPHERE EXPERIENCE</p>

        <h1>
          Find Your Kind of
          <span> Extraordinary.</span>
        </h1>

        <p>
          Discover exhibitions, explore new ideas and find experiences worth
          stepping into.
        </p>

        <div className="events-hero-bottom">
          <span>DISCOVER</span>
          <span>EXPERIENCE</span>
          <span>CONNECT</span>
        </div>
      </section>

      {/* EXHIBITIONS SECTION */}
      <section className="events-section">
        <div className="events-heading">
          <div>
            <p>EXPLORE WHAT'S NEXT</p>
            <h2>Discover Exhibitions</h2>
          </div>

          <span>
            {loading ? "Loading..." : `${filteredEvents.length} Exhibitions`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="events-toolbar">
          <div className="events-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search exhibitions or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">Default order</option>
            <option value="az">Name: A - Z</option>
            <option value="za">Name: Z - A</option>
          </select>
        </div>

        {/* STATUS TABS */}
        <div className="events-tabs">
          {["All", "Upcoming", "Ongoing", "Saved"].map((item) => (
            <button
              key={item}
              className={status === item ? "active" : ""}
              onClick={() => setStatus(item)}
            >
              {item}
              {item === "Saved" && ` (${saved.length})`}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="events-empty">
            <h3>Discovering exhibitions...</h3>
            <p>Please wait while we gather what's happening.</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="events-empty">
            <h3>Something went wrong.</h3>
            <p>{error}</p>
          </div>
        )}

        {/* NO EXHIBITIONS */}
        {!loading && !error && events.length === 0 && (
          <div className="events-empty">
            <h3>No exhibitions available yet.</h3>
            <p>Something exciting might be coming soon. Stay tuned!</p>
          </div>
        )}

        {/* NO FILTER RESULTS */}
        {!loading &&
          !error &&
          events.length > 0 &&
          filteredEvents.length === 0 && (
            <div className="events-empty">
              <h3>No exhibitions found.</h3>
              <p>Try another search or explore a different category.</p>
            </div>
          )}

        {/* EXHIBITION CARDS */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <article className="event-card" key={event._id}>
                <div className="event-image">
                  {event.coverImage ? (
                    <img src={event.coverImage} alt={event.title} />
                  ) : (
                    <div className="event-image-placeholder">
                      <span>EVENTSPHERE</span>
                    </div>
                  )}

                  <span
                    className={`event-status ${event.status?.toLowerCase()}`}
                  >
                    {event.status}
                  </span>

                  <button
                    className={`event-save ${
                      saved.includes(event._id) ? "saved" : ""
                    }`}
                    onClick={() => toggleSaved(event._id)}
                    aria-label="Save exhibition"
                  >
                    {saved.includes(event._id) ? "♥" : "♡"}
                  </button>
                </div>

                <div className="event-card-content">
                  <p className="event-theme">
                    {event.theme || "EXHIBITION"}
                  </p>

                  <h3>{event.title}</h3>

                  <p className="event-description">
                    {event.description ||
                      "Discover something extraordinary at this exhibition."}
                  </p>

                  <div className="event-details">
                    <p>
                      <MapPin size={15} />
                      {event.location}
                    </p>

                    <p>
                      <CalendarDays size={15} />
                      {formatDate(event.startDate)} -{" "}
                      {formatDate(event.endDate)}
                    </p>
                  </div>

                  {/* OPEN EXPLORE EXHIBITION PAGE */}
                  <button
                    className="event-details-button"
                    onClick={() => navigate(`/events/${event._id}`)}
                  >
                    Explore Exhibition <span>↗</span>
                  </button>

                  <div className="event-card-footer">
                    <span>
                      {event.registrationOpen
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>

                    <span
                      className={
                        event.registrationOpen
                          ? "registration-open"
                          : "registration-closed"
                      }
                    >
                      ●
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Events;
