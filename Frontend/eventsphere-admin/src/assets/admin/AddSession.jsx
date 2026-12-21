import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarClock, Plus, ImagePlus, ArrowLeft } from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const EXPOS_API = "http://localhost:5000/expos";
const SCHEDULE_API = "http://localhost:5000/schedule";
const EXPOS_CACHE_KEY = "eventsphere-expos-cache";
const LAST_EXPO_KEY = "eventsphere-last-expo-id";

const CATEGORIES = [
  "Keynote",
  "Panel",
  "Workshop",
  "Book Launch",
  "Networking",
  "Other",
];

const STATUSES = ["Scheduled", "Ongoing", "Completed", "Cancelled"];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeDateInput(rawDate) {
  if (!rawDate) return "";
  const str = String(rawDate);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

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

export default function AddSession() {
  const { isDark } = useThemeMode();
  const navigate = useNavigate();
  const locationState = useLocation();

  const todayStr = getTodayDateString();
  const stateExpoId = locationState.state?.expoId || "";

  const emptyForm = {
    title: "",
    description: "",
    sessionDate: todayStr,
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

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState(
    () => stateExpoId || sessionStorage.getItem(LAST_EXPO_KEY) || ""
  );
  const [formData, setFormData] = useState(emptyForm);

  const [loadingExpos, setLoadingExpos] = useState(true);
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

  const selectedExpo = expos.find((ex) => ex._id === selectedExpoId) || null;
  const expoStartStr = normalizeDateInput(selectedExpo?.startDate);
  const expoEndStr = normalizeDateInput(selectedExpo?.endDate);

  const minAllowedDate =
    expoStartStr && expoStartStr > todayStr ? expoStartStr : todayStr;
  const maxAllowedDate = expoEndStr || "";

  useEffect(() => {
    const controller = new AbortController();

    const applyExposList = (list) => {
      setExpos(list);
      if (list.length > 0) {
        const preferredId = stateExpoId || sessionStorage.getItem(LAST_EXPO_KEY) || "";
        const chosenExpo =
          list.find((ex) => ex._id === preferredId) ||
          list.find((ex) => ex._id === selectedExpoId) ||
          list[0];

        setSelectedExpoId(chosenExpo._id);
        sessionStorage.setItem(LAST_EXPO_KEY, chosenExpo._id);

        const startStr = normalizeDateInput(chosenExpo.startDate);
        const initialDate =
          startStr && startStr >= todayStr ? startStr : todayStr;

        setFormData((prev) => ({
          ...prev,
          sessionDate:
            prev.sessionDate && prev.sessionDate >= todayStr
              ? prev.sessionDate
              : initialDate,
          venue: chosenExpo.location || prev.venue || "Karachi Expo Centre",
        }));
      }
    };

    try {
      const cachedRaw = sessionStorage.getItem(EXPOS_CACHE_KEY);
      if (cachedRaw) {
        const cachedList = JSON.parse(cachedRaw);
        if (Array.isArray(cachedList) && cachedList.length > 0) {
          applyExposList(cachedList);
          setLoadingExpos(false);
        }
      }
    } catch {
      // ignore cache parse errors
    }

    const loadExpos = async () => {
      try {
        const res = await fetch(EXPOS_API, { signal: controller.signal });
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        applyExposList(list);
        try {
          sessionStorage.setItem(EXPOS_CACHE_KEY, JSON.stringify(list));
        } catch {
          // ignore storage quota errors
        }
      } catch (err) {
        if (err?.name !== "AbortError") {
          setError((prev) => prev || "Unable to load expos list from server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingExpos(false);
        }
      }
    };

    loadExpos();
    return () => controller.abort();
  }, [todayStr, stateExpoId]);

  const handleExpoChange = (nextExpoId) => {
    setSelectedExpoId(nextExpoId);
    if (nextExpoId) {
      sessionStorage.setItem(LAST_EXPO_KEY, nextExpoId);
    }

    const targetExpo = expos.find((ex) => ex._id === nextExpoId);
    if (!targetExpo) return;

    const startStr = normalizeDateInput(targetExpo.startDate);
    const minDate = startStr && startStr > todayStr ? startStr : todayStr;

    setFormData((prev) => ({
      ...prev,
      sessionDate: minDate,
      venue: targetExpo.location || prev.venue || "Karachi Expo Centre",
    }));
    if (error) setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "sessionDate" && value) {
      if (value < todayStr) {
        setError("Past date cannot be selected. Please choose today or a future date.");
        return;
      }
      if (minAllowedDate && value < minAllowedDate) {
        setError(`Session date cannot be before ${minAllowedDate}.`);
        return;
      }
      if (maxAllowedDate && value > maxAllowedDate) {
        setError(`Session date cannot be after expo end date (${maxAllowedDate}).`);
        return;
      }
    }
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
        speakerImage: typeof reader.result === "string" ? reader.result : "",
      }));
      if (error) setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedExpoId) {
      setError("Please select an expo first.");
      return;
    }
    if (!formData.booth.trim()) {
      setError("Please enter a booth number or name.");
      return;
    }
    if (!formData.sessionDate || formData.sessionDate < todayStr) {
      setError("Past date cannot be selected. Please choose today or a future date.");
      return;
    }
    if (minAllowedDate && formData.sessionDate < minAllowedDate) {
      setError(`Session date must be on or after ${minAllowedDate}.`);
      return;
    }
    if (maxAllowedDate && formData.sessionDate > maxAllowedDate) {
      setError(`Session date must be on or before expo end date (${maxAllowedDate}).`);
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
      expoId: selectedExpoId,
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
      const res = await fetch(SCHEDULE_API, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to add session.");
      } else {
        setSuccess(data.message || "Schedule session added successfully!");
        setFormData((prev) => ({
          ...emptyForm,
          sessionDate:
            prev.sessionDate && prev.sessionDate >= minAllowedDate
              ? prev.sessionDate
              : minAllowedDate,
          venue: prev.venue,
        }));
      }
    } catch {
      setError("Unable to connect to server while adding session.");
    } finally {
      setSaving(false);
    }
  };

  const primaryBtnBase = {
    backgroundImage: isDark
      ? "linear-gradient(135deg, #065f46 0%, #9a3412 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid #6ee7b7" : "1px solid #99f6e4",
    color: isDark ? "#ffffff" : "#0f172a",
    borderRadius: "8px",
    padding: "9px 18px",
    fontWeight: 600,
    fontSize: "0.86rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    cursor: "pointer",
    boxShadow: isDark
      ? "0 4px 12px rgba(0, 0, 0, 0.45)"
      : "0 4px 12px rgba(167, 243, 208, 0.5)",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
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
              ? "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f0fdf4 55%, #fff7ed 100%)",
            borderColor: borderCol,
            borderRadius: "14px",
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
                  Add Schedule Session
                </h4>
                <small style={{ color: textSub }}>
                  {selectedExpo
                    ? `Expo: ${selectedExpo.title}${
                        expoStartStr || expoEndStr
                          ? ` (${expoStartStr || "Start"} – ${expoEndStr || "End"})`
                          : ""
                      }`
                    : "EventSphere Admin — Create a new session slot under an expo"}
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select
                className="form-select form-select-sm fw-semibold"
                style={{ ...inputStyle, minWidth: "200px", borderRadius: "8px" }}
                value={selectedExpoId}
                onChange={(e) => handleExpoChange(e.target.value)}
                disabled={loadingExpos && expos.length === 0}
              >
                {expos.length === 0 ? (
                  <option value="">
                    {loadingExpos ? "Loading Expos..." : "No Expos Found"}
                  </option>
                ) : (
                  expos.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.title}
                    </option>
                  ))
                )}
              </select>

              <button
                type="button"
                onClick={() => navigate("/admin/schedule")}
                style={secondaryBtnBase}
              >
                <ArrowLeft size={14} />
                <span>Show Schedule</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Add Form Card */}
        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "14px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "4px",
              backgroundImage: "linear-gradient(90deg, #a7f3d0 0%, #fed7aa 100%)",
            }}
          />
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Session Title *</label>
                  <input
                    type="text"
                    name="title"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="e.g. Opening Keynote & Expo Vision"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Category</label>
                  <select
                    name="category"
                    className="form-select form-select-sm"
                    style={inputStyle}
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Status</label>
                  <select
                    name="status"
                    className="form-select form-select-sm"
                    style={inputStyle}
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Session Date *</label>
                  <input
                    type="date"
                    name="sessionDate"
                    min={minAllowedDate}
                    max={maxAllowedDate || undefined}
                    className="form-control form-control-sm"
                    style={inputStyle}
                    value={formData.sessionDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Start Time *</label>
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
                  <label className="form-label small fw-semibold">End Time *</label>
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

                  <label className="form-label small fw-semibold">Hall / Room *</label>
                  <input
                    type="text"
                    name="hallOrRoom"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    value={formData.hallOrRoom}
                    onChange={handleChange}
                    required
                  />

                  <label className="form-label small fw-semibold" style={labelStyle}>Booth *</label>
                  <input type="text" name="booth" className="form-control form-control-sm" style={inputStyle} placeholder="e.g. Booth A-12" value={formData.booth} onChange={handleChange} required />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Venue</label>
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
                  <label className="form-label small fw-semibold">Speaker Name</label>
                  <input
                    type="text"
                    name="speakerName"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="e.g. Ayesha Khan"
                    value={formData.speakerName}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Role / Title</label>
                  <input
                    type="text"
                    name="speakerRoleOrTitle"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="e.g. Chief AI Architect"
                    value={formData.speakerRoleOrTitle}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Organization</label>
                  <input
                    type="text"
                    name="speakerOrganization"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="e.g. Nexus Labs"
                    value={formData.speakerOrganization}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Speaker Topic</label>
                  <input
                    type="text"
                    name="speakerTopic"
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="e.g. Scaling Enterprise Agents"
                    value={formData.speakerTopic}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold d-flex align-items-center gap-1">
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
                  <label className="form-label small fw-semibold">Description</label>
                  <textarea
                    name="description"
                    rows={2}
                    className="form-control form-control-sm"
                    style={inputStyle}
                    placeholder="Session details and agenda..."
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end mt-3">
                <button
                  type="submit"
                  disabled={saving}
                  onMouseEnter={() => setHoveredKey("add")}
                  onMouseLeave={() => {
                    setHoveredKey(null);
                    setActiveKey(null);
                  }}
                  onMouseDown={() => setActiveKey("add")}
                  onMouseUp={() => setActiveKey(null)}
                  style={getAnimStyle(
                    primaryBtnBase,
                    hoveredKey === "add",
                    activeKey === "add",
                    isDark
                      ? "0 6px 16px rgba(0, 0, 0, 0.55)"
                      : "0 6px 16px rgba(254, 215, 170, 0.75)"
                  )}
                >
                  <Plus size={15} color={isDark ? "#a7f3d0" : "#0f766e"} />
                  <span>{saving ? "Adding..." : "Add Session"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}