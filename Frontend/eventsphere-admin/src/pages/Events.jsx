
import { useEffect, useState } from "react";
import axios from "axios";
import "./pages.css";

const API_URL = "http://localhost:5000";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_URL}/expos`);

        // Hide draft exhibitions from public visitors
        const publicEvents = response.data.expos.filter(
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="events-page">

      <section className="events-hero">
        <p className="events-eyebrow">EVENTSPHERE EXHIBITIONS</p>

        <h1>
          Find Your Kind of <span>Extraordinary.</span>
        </h1>

        <p>
          Discover exhibitions, explore new ideas, and find experiences
          worth stepping into.
        </p>
      </section>

      <section className="events-section">

        <div className="events-heading">
          <div>
            <p>EXPLORE WHAT'S NEXT</p>
            <h2>Discover Exhibitions</h2>
          </div>

          <span>{events.length} Exhibitions</span>
        </div>

        {loading && (
          <p className="events-message">Loading exhibitions...</p>
        )}

        {error && (
          <p className="events-message">{error}</p>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="events-empty">
            <h3>No exhibitions available yet.</h3>
            <p>Something exciting might be coming soon. Stay tuned!</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="events-grid">

            {events.map((event) => (
              <article className="event-card" key={event._id}>

                <div className="event-card-top">
                  <span className={`event-status ${event.status?.toLowerCase()}`}>
                    {event.status}
                  </span>

                  <span className="event-theme">
                    {event.theme || "EXHIBITION"}
                  </span>
                </div>

                <div className="event-card-content">

                  <h3>{event.title}</h3>

                  <p className="event-description">
                    {event.description || "Discover something extraordinary at this exhibition."}
                  </p>

                  <div className="event-details">
                    <p>
                      <span>LOCATION</span>
                      {event.location}
                    </p>

                    <p>
                      <span>DATES</span>
                      {formatDate(event.startDate)} - {formatDate(event.endDate)}
                    </p>
                  </div>

                  <div className="event-card-footer">
                    <span>
                      {event.registrationOpen
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>

                    <span className={event.registrationOpen ? "registration-open" : "registration-closed"}>
                      {event.registrationOpen ? "●" : "●"}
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
