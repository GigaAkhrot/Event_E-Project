import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  ArrowLeft,
  Type,
  FileText,
  MapPin,
  Calendar,
  Tag,
  Plus,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const EXPOS_API = "http://localhost:5000/expos";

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

export default function AddExpo() {
  const navigate = useNavigate();
  const { isDark } = useThemeMode();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    startDate: "",
    endDate: "",
    category: "Technology",
    status: "upcoming",
  });

  const [createdExpoId, setCreatedExpoId] = useState("");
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
  const labelColor = isDark ? "#ffffff" : "#0f172a";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  const handleReset = () => {
    setFormData({
      title: "",
      description: "",
      location: "",
      startDate: "",
      endDate: "",
      category: "Technology",
      status: "upcoming",
    });
    setCreatedExpoId("");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError("Please enter an expo title.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      category: formData.category,
      status: formData.status,
    };

    try {
      const res = await fetch(EXPOS_API, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || data.success === false) {
        setError(data.message || data.error || "Unable to create expo.");
      } else {
        const newId = data?.expo?._id || data?.data?._id || data?._id || "";
        setCreatedExpoId(newId);
        setSuccess(data.message || "Expo created successfully!");
        navigate("/admin/showexpos");
      }
    } catch {
      setError("Unable to connect to server while creating expo.");
    } finally {
      setSaving(false);
    }
  };

  const backBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "8px 14px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const submitBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.45)" : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "10px 22px",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const resetBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.26) 0%, rgba(154, 52, 18, 0.26) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "8px",
    padding: "10px 18px",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
  };

  const mintAddonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
    color: textMain,
    borderColor: borderCol,
  };

  const peachAddonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#fff7ed",
    color: textMain,
    borderColor: borderCol,
  };

  return (
    <div
      className={`min-vh-100 p-3 p-md-4 es-page-enter ${isDark ? "es-dark" : ""}`}
      style={{
        backgroundColor: pageBg,
        color: textMain,
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
        {/* Header Card */}
        <div
          className="card border mb-4"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "44px",
                  height: "44px",
                  background: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <CalendarPlus size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Add New Expo
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Create an expo and open it on the user side
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link
                to={createdExpoId ? `/expos/${createdExpoId}` : "/expos"}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => setHoveredKey("userView")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("userView")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  backBtnBase,
                  hoveredKey === "userView",
                  activeKey === "userView",
                  isDark
                    ? "0 6px 14px rgba(0,0,0,0.4)"
                    : "0 6px 14px rgba(254,215,170,0.65)"
                )}
              >
                <ExternalLink size={15} />
                <span>User Expo Page</span>
              </Link>

              <Link
                to="/admin/showexpos"
                onMouseEnter={() => setHoveredKey("back")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("back")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  backBtnBase,
                  hoveredKey === "back",
                  activeKey === "back",
                  isDark
                    ? "0 6px 14px rgba(0,0,0,0.4)"
                    : "0 6px 14px rgba(254,215,170,0.65)"
                )}
              >
                <ArrowLeft size={15} />
                <span>Back to Expos</span>
              </Link>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Add Expo Form Card */}
        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 p-md-5">
            <h6 className="fw-bold mb-3" style={{ color: textMain }}>
              Expo Details
            </h6>

            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Expo Title *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <Type size={16} />
                    </span>
                    <input
                      type="text"
                      name="title"
                      className="form-control"
                      style={inputStyle}
                      placeholder="e.g. Global Tech & AI Expo 2026"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Location / Venue *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <MapPin size={16} />
                    </span>
                    <input
                      type="text"
                      name="location"
                      className="form-control"
                      style={inputStyle}
                      placeholder="e.g. Expo Centre Hall 1"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Start Date *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <Calendar size={16} />
                    </span>
                    <input
                      type="date"
                      name="startDate"
                      className="form-control"
                      style={inputStyle}
                      value={formData.startDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    End Date *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <Calendar size={16} />
                    </span>
                    <input
                      type="date"
                      name="endDate"
                      className="form-control"
                      style={inputStyle}
                      value={formData.endDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Category
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <Tag size={16} />
                    </span>
                    <select
                      name="category"
                      className="form-select"
                      style={inputStyle}
                      value={formData.category}
                      onChange={handleChange}
                    >
                      <option value="Technology">Technology</option>
                      <option value="Business">Business</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Real Estate">Real Estate</option>
                      <option value="Lifestyle">Lifestyle</option>
                    </select>
                  </div>
                </div>

                <div className="col-md-4">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Status
                  </label>
                  <select
                    name="status"
                    className="form-select"
                    style={inputStyle}
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="col-md-8">
                  <label
                    className="form-label small fw-semibold"
                    style={{ color: labelColor }}
                  >
                    Description
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <FileText size={16} />
                    </span>
                    <textarea
                      name="description"
                      rows={3}
                      className="form-control"
                      style={inputStyle}
                      placeholder="Write expo overview, highlights, and exhibitor details..."
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <hr className="my-4" style={{ borderColor: borderCol, opacity: 1 }} />

              <div className="d-flex flex-wrap justify-content-end gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  onMouseEnter={() => setHoveredKey("reset")}
                  onMouseLeave={() => {
                    setHoveredKey(null);
                    setActiveKey(null);
                  }}
                  onMouseDown={() => setActiveKey("reset")}
                  onMouseUp={() => setActiveKey(null)}
                  style={getAnimStyle(
                    resetBtnBase,
                    hoveredKey === "reset",
                    activeKey === "reset",
                    isDark
                      ? "0 5px 12px rgba(0,0,0,0.4)"
                      : "0 5px 12px rgba(254,205,211,0.75)"
                  )}
                >
                  <RotateCcw size={15} />
                  <span>Reset</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  onMouseEnter={() => setHoveredKey("submit")}
                  onMouseLeave={() => {
                    setHoveredKey(null);
                    setActiveKey(null);
                  }}
                  onMouseDown={() => setActiveKey("submit")}
                  onMouseUp={() => setActiveKey(null)}
                  style={getAnimStyle(
                    submitBtnBase,
                    hoveredKey === "submit",
                    activeKey === "submit",
                    isDark
                      ? "0 6px 16px rgba(0,0,0,0.45)"
                      : "0 6px 16px rgba(254,215,170,0.75)"
                  )}
                >
                  <Plus size={16} />
                  <span>{saving ? "Saving Expo..." : "Save Expo"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}