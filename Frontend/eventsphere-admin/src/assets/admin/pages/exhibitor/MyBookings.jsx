import { useEffect, useState } from "react";
import {
  Ticket,
  CalendarDays,
  MapPin,
  Store,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const APPLICATIONS_API = "http://localhost:5000/exhibitor-applications";

function getStatusBadge(status) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "approved") {
    return {
      label: "Approved",
      icon: CheckCircle2,
      style: {
        backgroundColor: "rgba(34, 197, 94, 0.16)",
        border: "1px solid rgba(34, 197, 94, 0.45)",
        color: "#86efac",
      },
    };
  }

  if (normalized === "rejected") {
    return {
      label: "Rejected",
      icon: XCircle,
      style: {
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        border: "1px solid rgba(239, 68, 68, 0.45)",
        color: "#fca5a5",
      },
    };
  }

  return {
    label: "Pending",
    icon: Clock,
    style: {
      backgroundColor: "rgba(245, 158, 11, 0.16)",
      border: "1px solid rgba(245, 158, 11, 0.5)",
      color: "#fcd34d",
    },
  };
}

function formatDate(value) {
  if (!value) return "Date TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date TBA";
  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "approved" | "rejected"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      setError("Please log in as an exhibitor to view your bookings.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(APPLICATIONS_API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || data.error || "Unable to load your bookings.");
        setBookings([]);
        return;
      }

      setBookings(Array.isArray(data.applications) ? data.applications : []);
    } catch {
      setError("Network error while loading your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const counts = bookings.reduce(
    (acc, item) => {
      const s = String(item.status || "pending").toLowerCase();
      acc.all += 1;
      if (s === "pending") acc.pending += 1;
      else if (s === "approved") acc.approved += 1;
      else if (s === "rejected") acc.rejected += 1;
      return acc;
    },
    { all: 0, pending: 0, approved: 0, rejected: 0 }
  );

  const filteredBookings = bookings.filter((item) => {
    if (filter === "all") return true;
    return String(item.status || "pending").toLowerCase() === filter;
  });

  const purpleTabActive = {
    background: "linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)",
    border: "none",
    color: "#0b0d17",
    fontWeight: 600,
  };

  const tabInactive = {
    backgroundColor: "#14162b",
    border: "1px solid rgba(165, 180, 252, 0.25)",
    color: "#c7d2fe",
  };

  return (
    <div className="exhibitor-bookings">
      <div className="exhibitor-page-heading d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <span className="exhibitor-eyebrow">YOUR RESERVATIONS</span>
          <h2>My Bookings</h2>
          <p>Keep track of your exhibition booth reservations and approval status.</p>
        </div>

        <button
          type="button"
          onClick={fetchBookings}
          disabled={loading}
          className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
          style={{
            borderRadius: "10px",
            border: "1px solid rgba(165, 180, 252, 0.35)",
            backgroundColor: "#14162b",
            color: "#c7d2fe",
          }}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small mt-3">{error}</div>
      )}

      {/* Status Filter Tabs */}
      {!loading && bookings.length > 0 && (
        <div className="d-flex flex-wrap gap-2 my-4">
          {[
            { key: "all", label: `All (${counts.all})` },
            { key: "pending", label: `Pending (${counts.pending})` },
            { key: "approved", label: `Approved (${counts.approved})` },
            { key: "rejected", label: `Rejected (${counts.rejected})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className="btn btn-sm px-3 py-2"
              style={{
                borderRadius: "999px",
                ...(filter === tab.key ? purpleTabActive : tabInactive),
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div
          className="p-5 text-center rounded-4 mt-3"
          style={{
            backgroundColor: "#0f1020",
            border: "1px solid rgba(165, 180, 252, 0.18)",
            color: "#a5b4fc",
          }}
        >
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="exhibitor-empty-state">
          <div className="exhibitor-empty-icon">
            <Ticket size={38} />
          </div>

          <h4>No bookings yet</h4>
          <p>
            You haven&apos;t booked a booth yet. Explore available exhibition
            spaces and find the perfect spot for your company.
          </p>

          <a href="/exhibitor/book-booths" className="exhibitor-primary-btn">
            <Store size={17} />
            Explore Booths
          </a>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div
          className="p-4 text-center rounded-4"
          style={{
            backgroundColor: "#0f1020",
            border: "1px solid rgba(165, 180, 252, 0.18)",
            color: "#94a3b8",
          }}
        >
          No <strong>{filter}</strong> bookings found.
        </div>
      ) : (
        <div className="row g-3">
          {filteredBookings.map((booking) => {
            const badge = getStatusBadge(booking.status);
            const StatusIcon = badge.icon;
            const booth = booking.assignedBoothId || booking.requestedBoothId;
            const expo = booking.expoId;

            return (
              <div key={booking._id} className="col-12 col-lg-6">
                <div
                  className="h-100 p-4 rounded-4 d-flex flex-column gap-3"
                  style={{
                    backgroundColor: "#0f1020",
                    border: "1px solid rgba(165, 180, 252, 0.22)",
                    color: "#f8fafc",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div
                        className="small fw-semibold text-uppercase"
                        style={{ color: "#a5b4fc", letterSpacing: "0.06em" }}
                      >
                        {booking.companyName || "Company"}
                      </div>
                      <h5 className="fw-bold mb-1">
                        {expo?.title || "Exhibition"}
                      </h5>
                    </div>

                    <span
                      className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill small fw-semibold"
                      style={badge.style}
                    >
                      <StatusIcon size={14} />
                      {badge.label}
                    </span>
                  </div>

                  <div
                    className="d-flex flex-column gap-2 small"
                    style={{ color: "#cbd5e1" }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <CalendarDays size={15} color="#a5b4fc" />
                      <span>
                        {formatDate(expo?.startDate)}
                        {expo?.endDate ? ` – ${formatDate(expo.endDate)}` : ""}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <MapPin size={15} color="#a5b4fc" />
                      <span>{expo?.location || "Venue TBA"}</span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <Store size={15} color="#a5b4fc" />
                      <span>
                        Booth:{" "}
                        <strong style={{ color: "#f8fafc" }}>
                          {booth?.boothNumber || "Pending Assignment"}
                        </strong>
                        {booth?.zone ? ` · ${booth.zone}` : ""}
                        {booth?.size ? ` · ${booth.size}` : ""}
                      </span>
                    </div>
                  </div>

                  <div
                    className="p-3 rounded-3 d-flex justify-content-between align-items-center small mt-auto"
                    style={{
                      backgroundColor: "#14162b",
                      border: "1px solid rgba(165, 180, 252, 0.16)",
                    }}
                  >
                    <div>
                      <span style={{ color: "#94a3b8" }}>Booth Price: </span>
                      <strong style={{ color: "#c7d2fe" }}>
                        PKR {Number(booth?.price || 0).toLocaleString()}
                      </strong>
                    </div>
                    <span style={{ color: "#94a3b8" }}>
                      {booking.businessCategory || booking.preferredZone}
                    </span>
                  </div>

                  {booking.adminNote && (
                    <div
                      className="p-2 px-3 rounded-3 small"
                      style={{
                        backgroundColor: "rgba(165, 180, 252, 0.08)",
                        border: "1px solid rgba(165, 180, 252, 0.2)",
                        color: "#cbd5e1",
                      }}
                    >
                      <strong style={{ color: "#a5b4fc" }}>Admin Note:</strong>{" "}
                      {booking.adminNote}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}