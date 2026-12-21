import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CalendarClock, Pencil, ImagePlus, ArrowLeft } from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const SCHEDULE_API = "http://localhost:5000/schedule";

const CATEGORIES = [
  "Keynote",
  "Panel",
  "Workshop",
  "Book Launch",
  "Networking",
  "Other",
];

const STATUSES = ["Scheduled", "Ongoing", "Completed", "Cancelled"];

function getAuthHeaders() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("token") ||
    "";

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

const getAnimStyle = (baseStyle, isHovered, isActive, hoverShadow) => ({
  ...baseStyle,
  backgroundPosition: isHovered ? "100% 50%" : "0% 50%",
  transform: isActive
    ? "translateY(0px) scale(0.97)"
    : isHovered
    ? "translateY(-2px) scale(1.02)"
    : "translateY(0px) scale(1)",
  boxShadow: isHovered ? hoverShadow : baseStyle.boxShadow,
});

const emptyForm = {
  expoId: "",
  title: "",
  description: "",
  sessionDate: "",
  startTime: "10:00",
  endTime: "11:30",
  booth: "",
  venue: "Karachi Expo Centre",
  speakerName: "",
  speakerRoleOrTitle: "",
  speakerOrganization: "",
  speakerTopic: "",
  speakerImage: "",
  category: "Keynote",
  status: "Scheduled",
};

function mapSessionToForm(session) {
  const firstSpeaker = Array.isArray(session.speakers)
    ? session.speakers[0]
    : null;

  return {
    expoId: session.expoId?._id || session.expoId || "",
    title: session.title || "",
    description: session.description || "",
    sessionDate: session.sessionDate
      ? String(session.sessionDate).slice(0, 10)
      : "",
    startTime: session.timeSlot?.startTime || "10:00",
    endTime: session.timeSlot?.endTime || "11:30",
    booth: session.location?.booth || session.location?.hallOrRoom || "",
    venue: session.location?.venue || "Karachi Expo Centre",
    speakerName: firstSpeaker?.name || "",
    speakerRoleOrTitle: firstSpeaker?.roleOrTitle || "",
    speakerOrganization: firstSpeaker?.organization || "",
    speakerTopic: firstSpeaker?.topic || "",
    speakerImage: firstSpeaker?.image || "",
    category: CATEGORIES.includes(session.category)
      ? session.category
      : "Other",
    status: STATUSES.includes(session.status)
      ? session.status
      : "Scheduled",
  };
}

export default function UpdateSession() {
  const { isDark } = useThemeMode();
  const navigate = useNavigate();
  const locationState = useLocation();
  const { sessionId } = useParams();

  const passedSession = locationState.state?.session || null;

  const [formData, setFormData] = useState(
    passedSession ? mapSessionToForm(passedSession) : emptyForm
  );
  const [loadingSession, setLoadingSession] = useState(!passedSession);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const labelStyle = {
    color: textMain,
  };

  const optionStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
  };

  useEffect(() => {
    if (passedSession || !sessionId) return;

    const loadSession = async () => {
      setLoadingSession(true);

      try {
        const res = await fetch(`${SCHEDULE_API}/${sessionId}`);
        const data = await res.json();
        const found = data.session || data;

        if (res.ok && found?._id) {
          setFormData(mapSessionToForm(found));
        } else {
          setError(data.message || "Unable to load session details.");
        }
      } catch {
        setError("Unable to connect to server while loading session.");
      } finally {
        setLoadingSession(false);
      }
    };

    loadSession();
  }, [sessionId, passedSession]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSpeakerImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP, GIF).");
      return;
    }

    if (file.size > 3.5 * 1024 * 1024) {
      setError("Image size must be under 3.5MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        speakerImage:
          typeof reader.result === "string" ? reader.result : "",
      }));
      if (error) setError("");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!sessionId) {
      setError("Missing session ID.");
      return;
    }

    if (!formData.booth.trim()) {
      setError("Please enter a booth number or name.");
      return;
    }

    if (formData.endTime <= formData.startTime) {
      setError("End time must be after start time.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const speakersArray = formData.speakerName.trim()
      ? [
          {
            name: formData.speakerName.trim(),
            roleOrTitle: formData.speakerRoleOrTitle.trim(),
            organization: formData.speakerOrganization.trim(),
            topic: formData.speakerTopic.trim(),
            image: formData.speakerImage.trim(),
          },
        ]
      : [];

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      sessionDate: formData.sessionDate,
      timeSlot: {
        startTime: formData.startTime,
        endTime: formData.endTime,
      },
      location: {
        locationType: "Booth",
        booth: formData.booth.trim(),
        venue: formData.venue.trim() || "Karachi Expo Centre",
      },
      speakers: speakersArray,
      category: formData.category,
      status: formData.status,
    };

    try {
      const res = await fetch(`${SCHEDULE_API}/${sessionId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to update session.");
      } else {
        setSuccess(
          data.message || "Schedule session updated successfully!"
        );
      }
    } catch {
      setError("Unable to connect to server while updating session.");
    } finally {
      setSaving(false);
    }
  };

  const primaryBtnBase = {
    backgroundImage: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark
      ? "1px solid rgba(167, 243, 208, 0.45)"
      : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "9px 18px",
    fontWeight: 600,
    fontSize: "0.86rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const secondaryBtnBase = {
    backgroundImage: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "7px 13px",
    fontWeight: 600,
    fontSize: "0.82rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
    colorScheme: isDark ? "dark" : "light",
  };

  return (
    <div
      className="min-vh-100 p-3 p-md-4"
      style={{
        backgroundColor: pageBg,
        color: textMain,
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
        {/* Header */}
        <div
          className="card border mb-4"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(135deg, #0f172a 0%, rgba(167, 243, 208, 0.07) 55%, rgba(254, 215, 170, 0.07) 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f0fdf4 55%, #fff7ed 100%)",
            borderColor: borderCol,
            borderRadius: "14px",
            color: textMain,
          }}
        >
          <div className="card-body p-4 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundImage: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <CalendarClock size={21} />
              </div>

              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Update Schedule Session
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Modify session timing, booth, category,
                  status & speaker
                </small>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/admin/schedule")}
              style={secondaryBtnBase}
            >
              <ArrowLeft size={14} />
              <span>Back to Schedule</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small">{error}</div>
        )}

        {success && (
          <div className="alert alert-success py-2 small">{success}</div>
        )}

        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "14px",
            overflow: "hidden",
            color: textMain,
          }}
        >
          <div
            style={{
              height: "4px",
              backgroundImage:
                "linear-gradient(90deg, #a7f3d0 0%, #fed7aa 100%)",
            }}
          />

          <div className="card-body p-4">
            {loadingSession ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading session details...
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label
                      className="form-label small fw-semibold"
                      style={labelStyle}
                    >
                      Session Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Category
                    </label>
                    <select
                      name="category"
                      className="form-select form-select-sm"
                      style={inputStyle}
                      value={formData.category}
                      onChange={handleChange}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} style={optionStyle}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Status
                    </label>
                    <select
                      name="status"
                      className="form-select form-select-sm"
                      style={inputStyle}
                      value={formData.status}
                      onChange={handleChange}
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st} style={optionStyle}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Session Date *
                    </label>
                    <input
                      type="date"
                      name="sessionDate"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.sessionDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-2">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Start Time *
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.startTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-2">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      End Time *
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.endTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-2">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Booth *
                    </label>
                    <input
                      type="text"
                      name="booth"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="e.g. Booth A-12"
                      value={formData.booth}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Venue
                    </label>
                    <input
                      type="text"
                      name="venue"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.venue}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Speaker Name
                    </label>
                    <input
                      type="text"
                      name="speakerName"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.speakerName}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Role / Title
                    </label>
                    <input
                      type="text"
                      name="speakerRoleOrTitle"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.speakerRoleOrTitle}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Organization
                    </label>
                    <input
                      type="text"
                      name="speakerOrganization"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.speakerOrganization}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Speaker Topic
                    </label>
                    <input
                      type="text"
                      name="speakerTopic"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.speakerTopic}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label
                      className="form-label small fw-semibold d-flex align-items-center gap-1"
                      style={labelStyle}
                    >
                      <ImagePlus size={14} />
                      <span>Speaker Photo (Base64)</span>
                    </label>

                    <div className="d-flex align-items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control form-control-sm"
                        style={inputStyle}
                        onChange={handleSpeakerImageChange}
                      />

                      {formData.speakerImage && (
                        <img
                          src={formData.speakerImage}
                          alt="Speaker preview"
                          style={{
                            width: "36px",
                            height: "36px",
                            objectFit: "cover",
                            borderRadius: "8px",
                            border: `1px solid ${borderCol}`,
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold" style={labelStyle}>
                      Description
                    </label>
                    <textarea
                      name="description"
                      rows={2}
                      className="form-control form-control-sm"
                      style={inputStyle}
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => navigate("/admin/schedule")}
                    style={secondaryBtnBase}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    onMouseEnter={() => setHoveredKey("upd")}
                    onMouseLeave={() => {
                      setHoveredKey(null);
                      setActiveKey(null);
                    }}
                    onMouseDown={() => setActiveKey("upd")}
                    onMouseUp={() => setActiveKey(null)}
                    style={getAnimStyle(
                      primaryBtnBase,
                      hoveredKey === "upd",
                      activeKey === "upd",
                      isDark
                        ? "0 6px 16px rgba(0,0,0,0.45)"
                        : "0 6px 16px rgba(167,243,208,0.75)"
                    )}
                  >
                    <Pencil size={14} />
                    <span>{saving ? "Updating..." : "Update Session"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}