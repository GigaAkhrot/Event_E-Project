import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Filter,
  MapPin,
  Store,
  UserCheck,
  Repeat,
  MessageSquare,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const EXPOS_API = "http://localhost:5000/expos";
const BOOTHS_API = "http://localhost:5000/booth";
const APPLICATIONS_API = "http://localhost:5000/exhibitor-applications";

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

export default function ExhibitorRequests() {
  const { isDark } = useThemeMode();

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [applications, setApplications] = useState([]);
  const [availableBoothsByExpo, setAvailableBoothsByExpo] = useState({});
  const [selectedBooths, setSelectedBooths] = useState({});
  const [adminNotes, setAdminNotes] = useState({});

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f766e" && "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  useEffect(() => {
    const loadExpos = async () => {
      try {
        const res = await fetch(EXPOS_API);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);
      } catch {
        // Silent fallback if expos list fails
      }
    };
    loadExpos();
  }, []);

  const fetchBoothsForExpos = async (expoIds) => {
    const uniqueIds = [...new Set(expoIds.filter(Boolean))];
    const map = {};

    await Promise.all(
      uniqueIds.map(async (id) => {
        try {
          const res = await fetch(`${BOOTHS_API}/expo/${id}`);
          const data = await res.json();
          if (res.ok && Array.isArray(data.booths)) {
            map[id] = data.booths.filter(
              (b) => b.status === "available" || b.status === "reserved"
            );
          } else {
            map[id] = [];
          }
        } catch {
          map[id] = [];
        }
      })
    );

    setAvailableBoothsByExpo(map);
  };

  const fetchApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (selectedExpoId !== "all") params.set("expoId", selectedExpoId);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await fetch(`${APPLICATIONS_API}/admin${queryString}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to load exhibitor requests.");
        setApplications([]);
      } else {
        const list = data.applications || [];
        setApplications(list);

        const initialBooths = {};
        const initialNotes = {};
        const expoIds = [];

        list.forEach((app) => {
          const eId = app.expoId?._id || app.expoId;
          if (eId) expoIds.push(eId);
          initialBooths[app._id] =
            app.assignedBoothId?._id || app.requestedBoothId?._id || "";
          initialNotes[app._id] = app.adminNote || "";
        });

        setSelectedBooths(initialBooths);
        setAdminNotes(initialNotes);
        await fetchBoothsForExpos(expoIds);
      }
    } catch {
      setError("Unable to connect to server while fetching applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [selectedExpoId, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((a) => a.status === "pending").length,
      approved: applications.filter((a) => a.status === "approved").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const handleApprove = async (app) => {
    const boothId = selectedBooths[app._id];
    if (!boothId) {
      setError(`Please select an available booth before approving "${app.companyName}".`);
      return;
    }

    setProcessingId(app._id);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${APPLICATIONS_API}/${app._id}/approve`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          boothId,
          adminNote: adminNotes[app._id] || "",
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Failed to approve application.");
      } else {
        setSuccess(data.message || "Application approved & booth assigned!");
        await fetchApplications();
      }
    } catch {
      setError("Unable to connect to server while approving request.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReassign = async (app) => {
    const newBoothId = selectedBooths[app._id];
    if (!newBoothId || newBoothId === app.assignedBoothId?._id) {
      setError("Please select a different available booth to reassign.");
      return;
    }

    setProcessingId(app._id);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${APPLICATIONS_API}/${app._id}/reassign-booth`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ newBoothId }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Failed to reassign booth.");
      } else {
        setSuccess(data.message || "Booth reassigned successfully!");
        await fetchApplications();
      }
    } catch {
      setError("Unable to connect to server while reassigning booth.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (app) => {
    setProcessingId(app._id);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${APPLICATIONS_API}/${app._id}/reject`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          adminNote: adminNotes[app._id] || "",
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Failed to reject application.");
      } else {
        setSuccess(data.message || "Application rejected.");
        await fetchApplications();
      }
    } catch {
      setError("Unable to connect to server while rejecting request.");
    } finally {
      setProcessingId(null);
    }
  };

  const approveBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.45)" : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "7px 14px",
    fontWeight: 600,
    fontSize: "0.84rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const secondaryBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "7px 14px",
    fontWeight: 600,
    fontSize: "0.84rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const rejectBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.28) 0%, rgba(154, 52, 18, 0.28) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "8px",
    padding: "7px 14px",
    fontWeight: 600,
    fontSize: "0.84rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
  };

  const getStatusBadgeStyle = (status) => {
    if (status === "approved") {
      return {
        backgroundColor: isDark ? "rgba(167, 243, 208, 0.16)" : "#d1fae5",
        color: isDark ? "#a7f3d0" : "#065f46",
        border: `1px solid ${isDark ? "rgba(167, 243, 208, 0.35)" : "#6ee7b7"}`,
      };
    }
    if (status === "rejected") {
      return {
        backgroundColor: isDark ? "rgba(251, 113, 133, 0.16)" : "#ffe4e6",
        color: isDark ? "#fecdd3" : "#9f1239",
        border: `1px solid ${isDark ? "rgba(251, 113, 133, 0.35)" : "#fda4af"}`,
      };
    }
    return {
      backgroundColor: isDark ? "rgba(254, 215, 170, 0.16)" : "#ffedd5",
      color: isDark ? "#fed7aa" : "#9a3412",
      border: `1px solid ${isDark ? "rgba(254, 215, 170, 0.35)" : "#fdba74"}`,
    };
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
        {/* Header Card */}
        <div
          className="card border mb-4"
          style={{
            background: isDark
              ? "linear-gradient(135deg, #0f172a 0%, rgba(167, 243, 208, 0.07) 55%, rgba(254, 215, 170, 0.07) 100%)"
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
                  background: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <Building2 size={21} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Exhibitor Requests & Booth Approvals
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Review exhibitor applications & assign booths
                </small>
              </div>
            </div>

            {/* Summary Pills */}
            <div className="d-flex flex-wrap gap-2">
              <span
                className="badge rounded-pill px-3 py-2"
                style={{
                  backgroundColor: subtleBg,
                  color: textMain,
                  border: `1px solid ${borderCol}`,
                }}
              >
                Total: {counts.total}
              </span>
              <span
                className="badge rounded-pill px-3 py-2"
                style={getStatusBadgeStyle("pending")}
              >
                Pending: {counts.pending}
              </span>
              <span
                className="badge rounded-pill px-3 py-2"
                style={getStatusBadgeStyle("approved")}
              >
                Approved: {counts.approved}
              </span>
              <span
                className="badge rounded-pill px-3 py-2"
                style={getStatusBadgeStyle("rejected")}
              >
                Rejected: {counts.rejected}
              </span>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Filter & List Card */}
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
              background: "linear-gradient(90deg, #a7f3d0 0%, #fed7aa 100%)",
            }}
          />

          <div className="card-body p-3 p-md-4">
            {/* Toolbar */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center gap-1 small fw-semibold"
                  style={{ color: textSub }}
                >
                  <Filter size={14} />
                  <span>Filters:</span>
                </span>

                <select
                  className="form-select form-select-sm"
                  style={{ ...inputStyle, width: "190px", borderRadius: "8px" }}
                  value={selectedExpoId}
                  onChange={(e) => setSelectedExpoId(e.target.value)}
                >
                  <option value="all">All Expos</option>
                  {expos.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.title}
                    </option>
                  ))}
                </select>

                <select
                  className="form-select form-select-sm"
                  style={{ ...inputStyle, width: "155px", borderRadius: "8px" }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <button
                type="button"
                onClick={fetchApplications}
                onMouseEnter={() => setHoveredKey("refresh")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("refresh")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  secondaryBtnBase,
                  hoveredKey === "refresh",
                  activeKey === "refresh",
                  isDark
                    ? "0 5px 12px rgba(0,0,0,0.4)"
                    : "0 5px 12px rgba(254,215,170,0.65)"
                )}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Applications Cards */}
            {loading ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading exhibitor applications...
              </div>
            ) : applications.length === 0 ? (
              <div
                className="text-center py-5 rounded-3"
                style={{
                  backgroundColor: subtleBg,
                  border: `1px dashed ${borderCol}`,
                  color: textSub,
                }}
              >
                No exhibitor applications found for the selected filter.
              </div>
            ) : (
              <div className="row g-3">
                {applications.map((app) => {
                  const expoObj = app.expoId || {};
                  const expoIdStr = expoObj._id || app.expoId;
                  const expoBooths = availableBoothsByExpo[expoIdStr] || [];
                  const isBusy = processingId === app._id;

                  return (
                    <div className="col-12" key={app._id}>
                      <div
                        className="p-3 p-md-4 rounded-3 border"
                        style={{
                          backgroundColor: subtleBg,
                          borderColor: borderCol,
                        }}
                      >
                        <div className="row g-3 align-items-center">
                          {/* Left: Company & Exhibitor Info */}
                          <div className="col-lg-5">
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <h6 className="fw-bold mb-0" style={{ color: textMain }}>
                                {app.companyName}
                              </h6>
                              <span
                                className="badge rounded-pill text-uppercase"
                                style={{
                                  ...getStatusBadgeStyle(app.status),
                                  fontSize: "0.68rem",
                                }}
                              >
                                {app.status}
                              </span>
                            </div>

                            <div className="small mb-2" style={{ color: textSub }}>
                              <span className="d-inline-flex align-items-center gap-1 me-3">
                                <UserCheck size={13} />
                                {app.exhibitorId?.name || "Exhibitor"} (
                                {app.exhibitorId?.email || "N/A"})
                              </span>
                              <span className="d-inline-flex align-items-center gap-1">
                                <MapPin size={13} />
                                {expoObj.title || "Expo"}
                              </span>
                            </div>

                            {app.description && (
                              <p className="small mb-2" style={{ color: textMain }}>
                                {app.description}
                              </p>
                            )}

                            <div className="d-flex flex-wrap gap-2 small">
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: cardBg,
                                  color: textMain,
                                  border: `1px solid ${borderCol}`,
                                }}
                              >
                                Category: {app.businessCategory || "General"}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: cardBg,
                                  color: textMain,
                                  border: `1px solid ${borderCol}`,
                                }}
                              >
                                Pref: {app.preferredZone} · {app.preferredSize}
                              </span>
                              {app.requestedBoothId && (
                                <span
                                  className="badge"
                                  style={{
                                    backgroundColor: isDark ? "#0f172a" : "#fff7ed",
                                    color: isDark ? "#fed7aa" : "#9a3412",
                                    border: `1px solid ${borderCol}`,
                                  }}
                                >
                                  Requested: {app.requestedBoothId.boothNumber}
                                </span>
                              )}
                              {app.assignedBoothId && (
                                <span
                                  className="badge"
                                  style={{
                                    backgroundColor: isDark ? "#0f172a" : "#d1fae5",
                                    color: isDark ? "#a7f3d0" : "#065f46",
                                    border: `1px solid ${borderCol}`,
                                  }}
                                >
                                  Assigned: {app.assignedBoothId.boothNumber} (
                                  {app.assignedBoothId.zone})
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Middle: Booth Selector & Admin Note */}
                          <div className="col-lg-4">
                            <label className="form-label small fw-semibold mb-1 d-flex align-items-center gap-1">
                              <Store size={13} />
                              <span>Select Booth to Assign</span>
                            </label>
                            <select
                              className="form-select form-select-sm mb-2"
                              style={inputStyle}
                              value={selectedBooths[app._id] || ""}
                              onChange={(e) =>
                                setSelectedBooths((prev) => ({
                                  ...prev,
                                  [app._id]: e.target.value,
                                }))
                              }
                            >
                              <option value="">-- Select Available Booth --</option>
                              {app.assignedBoothId && (
                                <option value={app.assignedBoothId._id}>
                                  {app.assignedBoothId.boothNumber} ({app.assignedBoothId.zone}) - Currently Assigned
                                </option>
                              )}
                              {expoBooths.map((b) => (
                                <option key={b._id} value={b._id}>
                                  {b.boothNumber} — {b.zone} ({b.size}) · PKR{" "}
                                  {Number(b.price || 0).toLocaleString()}
                                </option>
                              ))}
                            </select>

                            <div className="input-group input-group-sm">
                              <span
                                className="input-group-text"
                                style={{
                                  backgroundColor: cardBg,
                                  color: textSub,
                                  borderColor: borderCol,
                                }}
                              >
                                <MessageSquare size={13} />
                              </span>
                              <input
                                type="text"
                                className="form-control"
                                style={inputStyle}
                                placeholder="Admin note (optional)..."
                                value={adminNotes[app._id] || ""}
                                onChange={(e) =>
                                  setAdminNotes((prev) => ({
                                    ...prev,
                                    [app._id]: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          </div>

                          {/* Right: Action Buttons */}
                          <div className="col-lg-3 d-flex flex-wrap justify-content-lg-end gap-2">
                            {app.status !== "approved" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApprove(app)}
                                onMouseEnter={() => setHoveredKey(`app-${app._id}`)}
                                onMouseLeave={() => {
                                  setHoveredKey(null);
                                  setActiveKey(null);
                                }}
                                onMouseDown={() => setActiveKey(`app-${app._id}`)}
                                onMouseUp={() => setActiveKey(null)}
                                style={getAnimStyle(
                                  approveBtnBase,
                                  hoveredKey === `app-${app._id}`,
                                  activeKey === `app-${app._id}`,
                                  isDark
                                    ? "0 5px 14px rgba(0,0,0,0.45)"
                                    : "0 5px 14px rgba(167,243,208,0.75)"
                                )}
                              >
                                <CheckCircle2 size={15} />
                                <span>{isBusy ? "..." : "Approve & Assign"}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReassign(app)}
                                onMouseEnter={() => setHoveredKey(`re-${app._id}`)}
                                onMouseLeave={() => {
                                  setHoveredKey(null);
                                  setActiveKey(null);
                                }}
                                onMouseDown={() => setActiveKey(`re-${app._id}`)}
                                onMouseUp={() => setActiveKey(null)}
                                style={getAnimStyle(
                                  secondaryBtnBase,
                                  hoveredKey === `re-${app._id}`,
                                  activeKey === `re-${app._id}`,
                                  isDark
                                    ? "0 5px 14px rgba(0,0,0,0.45)"
                                    : "0 5px 14px rgba(254,215,170,0.75)"
                                )}
                              >
                                <Repeat size={14} />
                                <span>{isBusy ? "..." : "Reassign Booth"}</span>
                              </button>
                            )}

                            {app.status !== "rejected" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReject(app)}
                                onMouseEnter={() => setHoveredKey(`rej-${app._id}`)}
                                onMouseLeave={() => {
                                  setHoveredKey(null);
                                  setActiveKey(null);
                                }}
                                onMouseDown={() => setActiveKey(`rej-${app._id}`)}
                                onMouseUp={() => setActiveKey(null)}
                                style={getAnimStyle(
                                  rejectBtnBase,
                                  hoveredKey === `rej-${app._id}`,
                                  activeKey === `rej-${app._id}`,
                                  isDark
                                    ? "0 5px 14px rgba(0,0,0,0.45)"
                                    : "0 5px 14px rgba(254,205,211,0.75)"
                                )}
                              >
                                <XCircle size={15} />
                                <span>Reject</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}