import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarRange,
  Search,
  CalendarPlus,
  Trash2,
  RefreshCw,
  MapPin,
  Flag,
  DoorOpen,
  Pencil,
  Calendar,
  Sparkles,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const API_URL = "http://localhost:5000/expos";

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

function formatDate(dateVal) {
  if (!dateVal) return "-";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ShowExpo() {
  const navigate = useNavigate();
  const { isDark } = useThemeMode();

  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // "list" | "grid"
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  const [deletingId, setDeletingId] = useState(null);
  const [updatingRegId, setUpdatingRegId] = useState(null);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const fetchExpos = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");
    try {
      const res = await fetch(API_URL);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Unable to load expos.");
      } else {
        setExpos(data.expos || []);
      }
    } catch (err) {
      setError("Unable to connect to the server. Please check your backend connection.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  // Reset to page 1 whenever search/filter/perPage changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, itemsPerPage]);

  const handleRegistrationToggle = async (expoId, nextVal) => {
    const registrationOpen = nextVal === "true";
    setUpdatingRegId(expoId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_URL}/${expoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Unable to update registration status.");
      } else {
        setExpos((prev) =>
          prev.map((item) =>
            item._id === expoId
              ? {
                  ...item,
                  registrationOpen: data.expo?.registrationOpen ?? registrationOpen,
                }
              : item
          )
        );
        setSuccess(
          registrationOpen
            ? "Registration opened successfully!"
            : "Registration closed successfully!"
        );
      }
    } catch (err) {
      setError("Server error while updating registration status.");
    } finally {
      setUpdatingRegId(null);
    }
  };

  const handleDelete = async (expoId) => {
    if (!expoId || deletingId) return;

    setDeletingId(expoId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_URL}/${expoId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Unable to delete expo.");
      } else {
        await fetchExpos(false);
        setSuccess(data.message || "Expo deleted successfully!");
      }
    } catch (err) {
      setError("Unable to connect to the server while deleting expo.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredExpos = expos.filter((expo) => {
    const matchesStatus = statusFilter === "all" || expo.status === statusFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      expo.title?.toLowerCase().includes(q) ||
      expo.location?.toLowerCase().includes(q) ||
      expo.theme?.toLowerCase().includes(q) ||
      expo.status?.toLowerCase().includes(q) ||
      expo.description?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(filteredExpos.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedExpos = filteredExpos.slice(startIndex, startIndex + itemsPerPage);

  const statusBadgeStyle = (status) => {
    if (status === "Ongoing") {
      return isDark
        ? {
            background:
              "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)",
            color: "#a7f3d0",
            border: "1px solid rgba(167, 243, 208, 0.45)",
          }
        : {
            background: "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
            color: "#0f766e",
            border: "1px solid #99f6e4",
          };
    }
    if (status === "Upcoming") {
      return isDark
        ? {
            backgroundColor: "rgba(254, 215, 170, 0.16)",
            color: "#fed7aa",
            border: "1px solid rgba(254, 215, 170, 0.35)",
          }
        : {
            backgroundColor: "#fff7ed",
            color: "#9a3412",
            border: "1px solid #fed7aa",
          };
    }
    if (status === "Completed") {
      return isDark
        ? {
            backgroundColor: "rgba(167, 243, 208, 0.15)",
            color: "#a7f3d0",
            border: "1px solid rgba(167, 243, 208, 0.35)",
          }
        : {
            backgroundColor: "#f0fdf4",
            color: "#166534",
            border: "1px solid #bbf7d0",
          };
    }
    return isDark
      ? {
          backgroundColor: "#1e293b",
          color: "#cbd5e1",
          border: "1px solid #475569",
        }
      : {
          backgroundColor: "#f8fafc",
          color: "#334155",
          border: "1px solid #cbd5e1",
        };
  };

  const addExpoBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.45)" : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "8px 16px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 3px 10px rgba(0, 0, 0, 0.35)"
      : "0 3px 10px rgba(167, 243, 208, 0.45)",
  };

  const refreshBtnBase = {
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
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 6px rgba(0, 0, 0, 0.3)"
      : "0 2px 6px rgba(203, 213, 225, 0.4)",
  };

  const editBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
      : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.4)" : "1px solid #a7f3d0",
    color: isDark ? "#a7f3d0" : "#1e293b",
    borderRadius: "7px",
    padding: "5px 10px",
    fontSize: "0.82rem",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const deleteBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.3) 0%, rgba(154, 52, 18, 0.3) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "7px",
    padding: "5px 10px",
    fontSize: "0.82rem",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
  };

  const addonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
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
        {/* Top Header Card */}
        <div
          className="card border mb-3"
          style={{
            background: isDark
              ? "linear-gradient(135deg, #0f172a 0%, rgba(167, 243, 208, 0.07) 55%, rgba(254, 215, 170, 0.07) 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f0fdf4 55%, #fff7ed 100%)",
            borderColor: borderCol,
            borderRadius: "14px",
          }}
        >
          <div className="card-body p-3 p-md-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "44px",
                  height: "44px",
                  background: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <CalendarRange size={20} />
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                    Expo Directory
                  </h4>
                  <span
                    className="badge rounded-pill px-2 py-1"
                    style={{
                      backgroundColor: isDark ? "rgba(167, 243, 208, 0.14)" : "#ffffff",
                      color: isDark ? "#a7f3d0" : "#0f766e",
                      border: `1px solid ${borderCol}`,
                      fontSize: "0.75rem",
                    }}
                  >
                    {filteredExpos.length} Total
                  </span>
                </div>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Compact list, pagination & quick actions
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {/* List / Card View Switcher */}
              <div
                className="btn-group"
                role="group"
                style={{
                  border: `1px solid ${borderCol}`,
                  borderRadius: "8px",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  title="Compact List View"
                  style={{
                    background:
                      viewMode === "list"
                        ? isDark
                          ? "linear-gradient(135deg, rgba(167, 243, 208, 0.25) 0%, rgba(254, 215, 170, 0.25) 100%)"
                          : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
                        : cardBg,
                    color: textMain,
                    border: "none",
                    padding: "7px 11px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <LayoutList size={15} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Card Grid View"
                  style={{
                    background:
                      viewMode === "grid"
                        ? isDark
                          ? "linear-gradient(135deg, rgba(167, 243, 208, 0.25) 0%, rgba(254, 215, 170, 0.25) 100%)"
                          : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
                        : cardBg,
                    color: textMain,
                    border: "none",
                    borderLeft: `1px solid ${borderCol}`,
                    padding: "7px 11px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <LayoutGrid size={15} />
                  <span>Cards</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => fetchExpos(true)}
                disabled={loading}
                onMouseEnter={() => setHoveredKey("refresh")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("refresh")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  refreshBtnBase,
                  hoveredKey === "refresh",
                  activeKey === "refresh",
                  isDark
                    ? "0 6px 14px rgba(0, 0, 0, 0.4)"
                    : "0 6px 14px rgba(254, 215, 170, 0.65)"
                )}
              >
                <RefreshCw
                  size={15}
                  style={{
                    transform: hoveredKey === "refresh" ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.35s ease",
                  }}
                />
                <span>Refresh</span>
              </button>

              <Link
                to="/admin/addexpo"
                onMouseEnter={() => setHoveredKey("add")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("add")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  addExpoBtnBase,
                  hoveredKey === "add",
                  activeKey === "add",
                  isDark
                    ? "0 6px 16px rgba(0, 0, 0, 0.45)"
                    : "0 6px 16px rgba(254, 215, 170, 0.75)"
                )}
              >
                <CalendarPlus size={15} />
                <span>Add Expo</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Search, Status Filter & Page Size Bar */}
        <div
          className="card border mb-3"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-3">
            <div className="row g-2 align-items-center">
              <div className="col-md-6">
                <div className="input-group input-group-sm">
                  <span className="input-group-text" style={addonStyle}>
                    <Search size={15} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Search title, location, theme..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-6 col-md-4">
                <div className="input-group input-group-sm">
                  <span
                    className="input-group-text"
                    style={{
                      ...addonStyle,
                      backgroundColor: isDark ? "#1e293b" : "#fff7ed",
                    }}
                  >
                    <Flag size={15} />
                  </span>
                  <select
                    className="form-select"
                    style={inputStyle}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="Draft">Draft</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="col-6 col-md-2">
                <select
                  className="form-select form-select-sm"
                  style={inputStyle}
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  title="Items per page"
                >
                  <option value={8}>8 / page</option>
                  <option value={15}>15 / page</option>
                  <option value={30}>30 / page</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Content Area */}
        {loading ? (
          <div
            className="card border text-center py-5"
            style={{ backgroundColor: cardBg, borderColor: borderCol, borderRadius: "12px" }}
          >
            <div style={{ color: textSub }}>Loading expos...</div>
          </div>
        ) : filteredExpos.length === 0 ? (
          <div
            className="card border text-center py-5"
            style={{ backgroundColor: cardBg, borderColor: borderCol, borderRadius: "12px" }}
          >
            <div style={{ color: textSub }}>No matching expos found.</div>
          </div>
        ) : viewMode === "list" ? (
          /* MODERN COMPACT LIST VIEW (Zero excessive scrolling) */
          <div
            className="card border"
            style={{
              backgroundColor: cardBg,
              borderColor: borderCol,
              borderRadius: "14px",
              overflow: "hidden",
            }}
          >
            {/* Top Pastel Accent Strip */}
            <div
              style={{
                height: "4px",
                width: "100%",
                background: "linear-gradient(90deg, #a7f3d0 0%, #fed7aa 100%)",
              }}
            />
            <div className="table-responsive">
              <table
                className="table align-middle mb-0"
                style={{
                  color: textMain,
                  "--bs-table-bg": cardBg,
                  "--bs-table-color": textMain,
                  "--bs-table-hover-bg": subtleBg,
                  "--bs-table-hover-color": textMain,
                  "--bs-table-border-color": borderCol,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: subtleBg, fontSize: "0.8rem" }}>
                    <th className="py-2 ps-3" style={{ color: textSub }}>
                      #
                    </th>
                    <th className="py-2" style={{ color: textSub }}>
                      EXPO & THEME
                    </th>
                    <th className="py-2" style={{ color: textSub }}>
                      LOCATION & DATES
                    </th>
                    <th className="py-2" style={{ color: textSub }}>
                      STATUS
                    </th>
                    <th className="py-2" style={{ color: textSub }}>
                      REGISTRATION
                    </th>
                    <th className="py-2 pe-3 text-end" style={{ color: textSub }}>
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedExpos.map((expo, idx) => {
                    const editKey = `edit-${expo._id}`;
                    const delKey = `del-${expo._id}`;

                    return (
                      <tr key={expo._id}>
                        <td className="ps-3 fw-semibold small" style={{ color: textSub }}>
                          {startIndex + idx + 1}
                        </td>

                        
<td style={{ maxWidth: "290px" }}>
  <div className="d-flex align-items-center gap-3">
    {expo.coverImage ? (
      <img
        src={expo.coverImage}
        alt={expo.title}
        style={{
          width: "65px",
          height: "48px",
          objectFit: "cover",
          borderRadius: "8px",
          border: `1px solid ${borderCol}`,
          flexShrink: 0,
        }}
      />
    ) : (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{
          width: "65px",
          height: "48px",
          borderRadius: "8px",
          backgroundColor: subtleBg,
          border: `1px solid ${borderCol}`,
          color: textSub,
          flexShrink: 0,
          fontSize: "11px",
        }}
      >
        No image
      </div>
    )}

    <div className="min-w-0">
      <div className="fw-semibold text-truncate" style={{ color: textMain }}>
        {expo.title}
      </div>

      {expo.theme && (
        <div
          className="d-flex align-items-center gap-1 text-truncate"
          style={{
            fontSize: "0.78rem",
            color: isDark ? "#a7f3d0" : "#0f766e",
          }}
        >
          <Sparkles size={11} />
          <span>{expo.theme}</span>
        </div>
      )}
    </div>
  </div>
</td>


                        <td style={{ fontSize: "0.82rem" }}>
                          <div className="d-flex align-items-center gap-1" style={{ color: textMain }}>
                            <MapPin size={13} style={{ color: isDark ? "#fed7aa" : "#c2410c" }} />
                            <span>{expo.location}</span>
                          </div>
                          <div className="d-flex align-items-center gap-1 mt-1" style={{ color: textSub }}>
                            <Calendar size={12} />
                            <span>
                              {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className="badge px-2 py-1 fw-semibold"
                            style={{ ...statusBadgeStyle(expo.status), borderRadius: "999px" }}
                          >
                            {expo.status}
                          </span>
                        </td>

                        <td style={{ width: "135px" }}>
                          <div className="d-flex align-items-center gap-1">
                            <DoorOpen
                              size={14}
                              style={{
                                color: expo.registrationOpen
                                  ? isDark
                                    ? "#4ade80"
                                    : "#16a34a"
                                  : textSub,
                                flexShrink: 0,
                              }}
                            />
                            <select
                              className="form-select form-select-sm fw-medium"
                              style={{ ...inputStyle, borderRadius: "7px", fontSize: "0.8rem" }}
                              value={String(Boolean(expo.registrationOpen))}
                              disabled={updatingRegId === expo._id}
                              onChange={(e) =>
                                handleRegistrationToggle(expo._id, e.target.value)
                              }
                            >
                              <option value="false">Closed</option>
                              <option value="true">Open</option>
                            </select>
                          </div>
                        </td>

                        <td className="pe-3 text-end">
                          <div className="d-inline-flex align-items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/editexpo/${expo._id}`)}
                              onMouseEnter={() => setHoveredKey(editKey)}
                              onMouseLeave={() => {
                                setHoveredKey(null);
                                setActiveKey(null);
                              }}
                              onMouseDown={() => setActiveKey(editKey)}
                              onMouseUp={() => setActiveKey(null)}
                              style={getAnimStyle(
                                editBtnBase,
                                hoveredKey === editKey,
                                activeKey === editKey,
                                isDark
                                  ? "0 4px 10px rgba(0, 0, 0, 0.4)"
                                  : "0 4px 10px rgba(254, 215, 170, 0.7)"
                              )}
                            >
                              <Pencil size={13} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(expo._id)}
                              disabled={deletingId === expo._id}
                              onMouseEnter={() => setHoveredKey(delKey)}
                              onMouseLeave={() => {
                                setHoveredKey(null);
                                setActiveKey(null);
                              }}
                              onMouseDown={() => setActiveKey(delKey)}
                              onMouseUp={() => setActiveKey(null)}
                              style={getAnimStyle(
                                deleteBtnBase,
                                hoveredKey === delKey,
                                activeKey === delKey,
                                isDark
                                  ? "0 4px 10px rgba(0, 0, 0, 0.4)"
                                  : "0 4px 10px rgba(254, 205, 211, 0.75)"
                              )}
                            >
                              <Trash2 size={13} />
                              <span>{deletingId === expo._id ? "..." : "Delete"}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* COMPACT CARD GRID VIEW */
          <div className="row g-3">
            {paginatedExpos.map((expo, idx) => {
              const editKey = `edit-${expo._id}`;
              const delKey = `del-${expo._id}`;

              return (
                <div className="col-12 col-md-6 col-xl-4" key={expo._id}>
                  <div
                    className="card border h-100 d-flex flex-column"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: borderCol,
                      borderRadius: "12px",
                      overflow: "hidden",
                    }}
                  >
                    {expo.coverImage ? (
  <img
    src={expo.coverImage}
    alt={expo.title}
    style={{
      width: "100%",
      height: "175px",
      objectFit: "cover",
      display: "block",
    }}
  />
) : (
  <div
    className="d-flex align-items-center justify-content-center"
    style={{
      height: "175px",
      background: isDark
        ? "linear-gradient(135deg, #1e293b, #312e48)"
        : "linear-gradient(135deg, #d1fae5, #ffedd5)",
      color: textSub,
      fontSize: "0.85rem",
    }}
  >
    No cover image
  </div>
)}
                    <div className="card-body p-3 d-flex flex-column flex-grow-1">
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <span className="small fw-semibold" style={{ color: textSub }}>
                          #{startIndex + idx + 1}
                        </span>
                        <span
                          className="badge px-2 py-1 fw-semibold"
                          style={{ ...statusBadgeStyle(expo.status), borderRadius: "999px" }}
                        >
                          {expo.status}
                        </span>
                      </div>

                      <h6 className="fw-bold mb-1" style={{ color: textMain }}>
                        {expo.title}
                      </h6>

                      {expo.theme && (
                        <small
                          className="d-inline-flex align-items-center gap-1 mb-2"
                          style={{ color: isDark ? "#a7f3d0" : "#0f766e" }}
                        >
                          <Sparkles size={12} />
                          {expo.theme}
                        </small>
                      )}

                      <div
                        className="p-2 rounded-2 mb-2 small"
                        style={{ backgroundColor: subtleBg, border: `1px solid ${borderCol}` }}
                      >
                        <div className="d-flex align-items-center gap-1 text-truncate">
                          <MapPin size={13} style={{ color: isDark ? "#fed7aa" : "#c2410c" }} />
                          <span>{expo.location}</span>
                        </div>
                        <div className="d-flex align-items-center gap-1 mt-1" style={{ color: textSub }}>
                          <Calendar size={13} />
                          <span>
                            {formatDate(expo.startDate)} – {formatDate(expo.endDate)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto d-flex align-items-center justify-content-between gap-2 pt-2 border-top" style={{ borderColor: borderCol }}>
                        <select
                          className="form-select form-select-sm"
                          style={{ ...inputStyle, width: "115px", fontSize: "0.8rem" }}
                          value={String(Boolean(expo.registrationOpen))}
                          disabled={updatingRegId === expo._id}
                          onChange={(e) => handleRegistrationToggle(expo._id, e.target.value)}
                        >
                          <option value="false">Closed</option>
                          <option value="true">Open</option>
                        </select>

                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/editexpo/${expo._id}`)}
                            style={editBtnBase}
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(expo._id)}
                            disabled={deletingId === expo._id}
                            style={deleteBtnBase}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Bar */}
        {!loading && filteredExpos.length > 0 && (
          <div
            className="card border mt-3"
            style={{
              backgroundColor: cardBg,
              borderColor: borderCol,
              borderRadius: "12px",
            }}
          >
            <div className="card-body py-2 px-3 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2">
              <small style={{ color: textSub }}>
                Showing <strong>{startIndex + 1}</strong>–
                <strong>{Math.min(startIndex + itemsPerPage, filteredExpos.length)}</strong> of{" "}
                <strong>{filteredExpos.length}</strong> expos
              </small>

              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{
                    ...refreshBtnBase,
                    padding: "5px 10px",
                    fontSize: "0.82rem",
                    opacity: safePage <= 1 ? 0.5 : 1,
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>

                <span
                  className="px-3 py-1 fw-semibold small rounded-2"
                  style={{
                    backgroundColor: subtleBg,
                    border: `1px solid ${borderCol}`,
                    color: textMain,
                  }}
                >
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{
                    ...refreshBtnBase,
                    padding: "5px 10px",
                    fontSize: "0.82rem",
                    opacity: safePage >= totalPages ? 0.5 : 1,
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}