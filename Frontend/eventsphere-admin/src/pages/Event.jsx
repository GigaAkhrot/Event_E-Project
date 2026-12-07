
import { useState } from "react";
import { Search, MapPin, CalendarDays, ArrowUpDown } from "lucide-react";
import "./pages.css";

const sampleEvents = [
  {
    id: 1,
    title: "Couture & Culture Expo",
    category: "Fashion & Design",
    location: "Karachi Expo Centre",
    date: "March 12 - 15, 2027",
    status: "Upcoming",
    description: "Discover fashion, creativity and the future of design.",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000"
  },
  {
    id: 2,
    title: "Future Tech Expo",
    category: "Technology & AI",
    location: "Lahore International Centre",
    date: "April 08 - 10, 2027",
    status: "Upcoming",
    description: "Explore tomorrow's technology, AI and innovation.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000"
  },
  {
    id: 3,
    title: "Auto Innovation Expo",
    category: "Automotive",
    location: "Karachi Expo Centre",
    date: "February 20 - 23, 2027",
    status: "Ongoing",
    description: "Experience automotive design, engineering and performance.",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000"
  },
  {
    id: 4,
    title: "Beyond the Screen",
    category: "Gaming & Esports",
    location: "Islamabad Convention Centre",
    date: "May 16 - 18, 2027",
    status: "Upcoming",
    description: "Step into gaming worlds, esports and digital entertainment.",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000"
  },
  {
    id: 5,
    title: "Art & Imagination",
    category: "Art & Museums",
    location: "Lahore Arts Pavilion",
    date: "June 05 - 07, 2027",
    status: "Upcoming",
    description: "A celebration of artistic expression and imagination.",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1000"
  },
  {
    id: 6,
    title: "The World of Wellness",
    category: "Health & Wellness",
    location: "Karachi Convention Centre",
    date: "January 18 - 20, 2027",
    status: "Ongoing",
    description: "Discover new ideas in healthcare, wellness and science.",
    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=1000"
  }
];

const categories = [
  "All Categories",
  "Fashion & Design",
  "Technology & AI",
  "Automotive",
  "Gaming & Esports",
  "Art & Museums",
  "Health & Wellness"
];

function Events() {
  const [events] = useState(sampleEvents);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("default");
  const [saved, setSaved] = useState([]);

  const filteredEvents = events
    .filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        event.location.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" || event.category === category;

      const matchesStatus =
        status === "All" ||
        (status === "Saved"
          ? saved.includes(event.id)
          : event.status === status);

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "za") return b.title.localeCompare(a.title);
      return 0;
    });

  const toggleSaved = (id) => {
    setSaved((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <main className="events-page">

      <section className="events-hero">
        <p className="events-eyebrow">THE EVENTSPHERE EXPERIENCE</p>

        <h1>
          Find Your Kind of
          <span> Extraordinary.</span>
        </h1>

        <p>
          Discover exhibitions, explore new ideas and find
          experiences worth stepping into.
        </p>

        <div className="events-hero-bottom">
          <span>DISCOVER</span>
          <span>EXPERIENCE</span>
          <span>CONNECT</span>
        </div>
      </section>

      <section className="events-section">

        <div className="events-heading">
          <div>
            <p>EXPLORE WHAT'S NEXT</p>
            <h2>Discover Exhibitions</h2>
          </div>

          <span>{filteredEvents.length} Exhibitions</span>
        </div>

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

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Default order</option>
            <option value="az">Name: A - Z</option>
            <option value="za">Name: Z - A</option>
          </select>

        </div>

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

        {filteredEvents.length === 0 ? (
          <div className="events-empty">
            <h3>No exhibitions found.</h3>
            <p>Try another search or explore a different category.</p>
          </div>
        ) : (
          <div className="events-grid">

            {filteredEvents.map((event) => (
              <article className="event-card" key={event.id}>

                <div className="event-image">
                  <img src={event.image} alt={event.title} />

                  <span className={`event-status ${event.status.toLowerCase()}`}>
                    {event.status}
                  </span>

                  <button
                    className={`event-save ${saved.includes(event.id) ? "saved" : ""}`}
                    onClick={() => toggleSaved(event.id)}
                    aria-label="Save exhibition"
                  >
                    {saved.includes(event.id) ? "♥" : "♡"}
                  </button>
                </div>

                <div className="event-card-content">

                  <p className="event-theme">{event.category}</p>

                  <h3>{event.title}</h3>

                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-details">
                    <p>
                      <MapPin size={15} />
                      {event.location}
                    </p>

                    <p>
                      <CalendarDays size={15} />
                      {event.date}
                    </p>
                  </div>

                  <button className="event-details-button">
                    Explore Exhibition <span>↗</span>
                  </button>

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
