import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarClock,
  Plus,
  Pencil,
  Trash2,
  Mic,
  MapPin,
  Clock,
  RefreshCw,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const EXPOS_API = "http://localhost:5000/expos";
const SCHEDULE_API = "http://localhost:5000/schedule";
const LAST_EXPO_KEY = "eventsphere-last-expo-id";

function getAuthHeaders() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("token") ||
    "";

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function normalizeDateInput(rawDate) {
  if (!rawDate) return "";
  const str = String(rawDate);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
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

function formatSpeakersLabel(speakers) {
  if (!Array.isArray(speakers) || speakers.length === 0) return "TBA";

  return speakers
    .map((sp) => {
      if (typeof sp === "string") return sp;
      if (sp && typeof sp === "object") {
        const parts = [sp.name || "Speaker"];
        if (sp.roleOrTitle) parts.push(`(${sp.roleOrTitle})`);
        if (sp.organization) parts.push(`- ${sp.organization}`);
        return parts.join(" ");
      }
      return "";
    })
    .filter(Boolean)
    .join(", ");
}

export default function ShowSchedule() {
  const { isDark } = useThemeMode();
  const navigate = useNavigate();
  const sessionsAbortRef = useRef(null);

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState(
    () => sessionStorage.getItem(LAST_EXPO_KEY) || ""
  );
  const [activeExpoInfo, setActiveExpoInfo] = useState(null);
  const [sessions, setSessions] = useState([]);

  const [dateFilter, setDateFilter] = useState("");
  const [hallFilter, setHallFilter] = useState("");

  const [loadingExpos, setLoadingExpos] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#e2e8f0" : "#64748b";

  const selectedExpo =
    activeExpoInfo || expos.find((ex) => ex._id === selectedExpoId) || null;

  const expoStartStr = normalizeDateInput(selectedExpo?.startDate);
  const expoEndStr = normalizeDateInput(selectedExpo?.endDate);

  useEffect(() => {
    const controller = new AbortController();

    const loadExpos = async () => {
      setLoadingExpos(true);

      try {
        const res = await fetch(EXPOS_API, { signal: controller.signal });
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];

        setExpos(list);

        if (list.length > 0) {
          setSelectedExpoId((prev) => {
            const validPrev = list.some((item) => item._id === prev);
            const chosen = validPrev ? prev : list[0]._id;
            sessionStorage.setItem(LAST_EXPO_KEY, chosen);
            return chosen;
          });
        }
      } catch (err) {
        if (err?.name !== "AbortError") {
          setError("Unable to load expos list from server.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingExpos(false);
      }
    };

    loadExpos();
    return () => controller.abort();
  }, []);

  const fetchSessions = async (expoId = selectedExpoId) => {
    if (!expoId) {
      setSessions([]);
      setActiveExpoInfo(null);
      return;
    }

    if (sessionsAbortRef.current) {
      sessionsAbortRef.current.abort();
    }

    const controller = new AbortController();
    sessionsAbortRef.current = controller;

    setLoadingSessions(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (dateFilter) params.set("date", dateFilter);
      if (hallFilter.trim()) params.set("hall", hallFilter.trim());

      const query = params.toString() ? `?${params.toString()}` : "";

      const res = await fetch(
        `${SCHEDULE_API}/expo/${expoId}${query}`,
        { signal: controller.signal }
      );

      const data = await res.json();

      if (controller.signal.aborted) return;

      if (!res.ok) {
        setError(data.message || data.error || "Unable to load schedule sessions.");
        setSessions([]);
      } else {
        if (data.expo) setActiveExpoInfo(data.expo);
        setSessions(data.sessions || []);
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError("Unable to connect to server while fetching schedule.");
      }
    } finally {
      if (!controller.signal.aborted) setLoadingSessions(false);
    }
  };

  // Filters change hone ke baad 350ms wait karke API call hogi.
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSessions(selectedExpoId);
    }, 350);

    return () => {
      clearTimeout(timer);
      if (sessionsAbortRef.current) {
        sessionsAbortRef.current.abort();
      }
    };
  }, [selectedExpoId, dateFilter, hallFilter]);

  const handleExpoSelect = (nextExpoId) => {
    setSelectedExpoId(nextExpoId);

    if (nextExpoId) {
      sessionStorage.setItem(LAST_EXPO_KEY, nextExpoId);
    }

    setActiveExpoInfo(null);
    setDateFilter("");
    setHallFilter("");
    setSuccess("");
    setError("");
  };

  const handleDelete = async (sessionId) => {
    if (!sessionId || deletingId) return;

    setDeletingId(sessionId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${SCHEDULE_API}/${sessionId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to delete session.");
      } else {
        setSuccess(data.message || "Session deleted successfully!");
        await fetchSessions(selectedExpoId);
      }
    } catch {
      setError("Unable to connect to server while deleting session.");
    } finally {
      setDeletingId(null);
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
    padding: "8px 16px",
    fontWeight: 600,
    fontSize: "0.84rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    boxShadow: isDark
      ? "0 4px 12px rgba(0, 0, 0, 0.45)"
      : "0 4px 12px rgba(167, 243, 208, 0.5)",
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

  const dangerBtnBase = {
    backgroundImage: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.32) 0%, rgba(154, 52, 18, 0.32) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark
      ? "1px solid rgba(251, 113, 133, 0.45)"
      : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "8px",
    padding: "6px 11px",
    fontWeight: 600,
    fontSize: "0.8rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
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
                  Expo Schedule & Sessions
                </h4>
                <small style={{ color: textSub }}>
                  {selectedExpo
                    ? `Expo: ${selectedExpo.title}${
                        expoStartStr || expoEndStr
                          ? ` (${expoStartStr || "Start"} – ${expoEndStr || "End"})`
                          : ""
                      }${selectedExpo.location ? ` • ${selectedExpo.location}` : ""}`
                    : "EventSphere Admin — Browse sessions, filter by date/hall, update or delete"}
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select
                className="form-select form-select-sm fw-semibold"
                style={{ ...inputStyle, minWidth: "200px", borderRadius: "8px" }}
                value={selectedExpoId}
                onChange={(e) => handleExpoSelect(e.target.value)}
                disabled={loadingExpos}
              >
                {loadingExpos ? (
                  <option value="">Loading Expos...</option>
                ) : expos.length === 0 ? (
                  <option value="">No Expos Found</option>
                ) : (
                  expos.map((ex) => (
                    <option key={ex._id} value={ex._id}>{ex.title}</option>
                  ))
                )}
              </select>

              <button
                type="button"
                onClick={() =>
                  navigate("/admin/schedule/add", {
                    state: { expoId: selectedExpoId },
                  })
                }
                onMouseEnter={() => setHoveredKey("go-add")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("go-add")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  primaryBtnBase,
                  hoveredKey === "go-add",
                  activeKey === "go-add",
                  isDark
                    ? "0 6px 16px rgba(0, 0, 0, 0.55)"
                    : "0 6px 16px rgba(254, 215, 170, 0.75)"
                )}
              >
                <Plus size={15} color={isDark ? "#a7f3d0" : "#0f766e"} />
                <span>Add Session</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "14px",
          }}
        >
          <div className="card-body p-3 p-md-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex flex-wrap gap-2">
                <input
                  type="date"
                  min={expoStartStr || undefined}
                  max={expoEndStr || undefined}
                  className="form-control form-control-sm"
                  style={{ ...inputStyle, width: "160px", borderRadius: "8px" }}
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  title="Filter by date"
                />

                <input
                  type="text"
                  className="form-control form-control-sm"
                  style={{ ...inputStyle, width: "175px", borderRadius: "8px" }}
                  placeholder="Filter by Hall (e.g. Hall 1)"
                  value={hallFilter}
                  onChange={(e) => setHallFilter(e.target.value)}
                />

                {(dateFilter || hallFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDateFilter("");
                      setHallFilter("");
                    }}
                    style={secondaryBtnBase}
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => fetchSessions(selectedExpoId)}
                style={secondaryBtnBase}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>

            {loadingSessions ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading schedule sessions...
              </div>
            ) : sessions.length === 0 ? (
              <div
                className="text-center py-5 rounded-3"
                style={{
                  backgroundColor: subtleBg,
                  border: `1px dashed ${borderCol}`,
                  color: textSub,
                }}
              >
                No schedule sessions found for this expo.
              </div>
            ) : (
              <div className="row g-3">
                {sessions.map((s) => {
                  const firstSpeaker = Array.isArray(s.speakers)
                    ? s.speakers[0]
                    : null;

                  return (
                    <div className="col-12" key={s._id}>
                      <div
                        className="p-3 p-md-4 rounded-3 border d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3"
                        style={{
                          backgroundColor: subtleBg,
                          borderColor: borderCol,
                        }}
                      >
                        <div className="d-flex align-items-start gap-3">
                          {firstSpeaker?.image && (
                            <img
                              src={firstSpeaker.image}
                              alt={firstSpeaker.name || s.title}
                              style={{
                                width: "56px",
                                height: "56px",
                                objectFit: "cover",
                                borderRadius: "10px",
                                border: `1px solid ${borderCol}`,
                                flexShrink: 0,
                              }}
                            />
                          )}

                          <div>
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <h6 className="fw-bold mb-0" style={{ color: textMain }}>
                                {s.title}
                              </h6>

                              <span
                                className="badge rounded-pill"
                                style={{
                                  backgroundColor: isDark
                                    ? "rgba(167, 243, 208, 0.16)"
                                    : "#d1fae5",
                                  color: isDark ? "#a7f3d0" : "#065f46",
                                  border: `1px solid ${borderCol}`,
                                  fontSize: "0.7rem",
                                }}
                              >
                                {s.category || "Other"}
                              </span>

                              <span
                                className="badge rounded-pill text-uppercase"
                                style={{
                                  backgroundColor: cardBg,
                                  color: textMain,
                                  border: `1px solid ${borderCol}`,
                                  fontSize: "0.68rem",
                                }}
                              >
                                {s.status || "Scheduled"}
                              </span>
                            </div>

                            <div className="small mb-1" style={{ color: textSub }}>
                              <span className="me-3 d-inline-flex align-items-center gap-1">
                                <Clock size={13} />
                                {s.sessionDate
                                  ? String(s.sessionDate).slice(0, 10)
                                  : ""}
                                {" | "}
                                {s.timeSlot?.startTime || "--:--"} –{" "}
                                {s.timeSlot?.endTime || "--:--"}
                              </span>

                              <span className="me-3 d-inline-flex align-items-center gap-1">
                                <MapPin size={13} />
                                {s.location?.hallOrRoom || "Hall 1"}
                                {s.location?.venue ? ` (${s.location.venue})` : ""}
                              </span>

                              <span className="d-inline-flex align-items-center gap-1">
                                <Mic size={13} />
                                {formatSpeakersLabel(s.speakers)}
                              </span>
                            </div>

                            {firstSpeaker?.topic && (
                              <div className="small mb-1" style={{ color: textSub }}>
                                Topic: {firstSpeaker.topic}
                              </div>
                            )}

                            {s.description && (
                              <p className="small mb-0" style={{ color: textMain }}>
                                {s.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="d-flex gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/admin/schedule/update/${s._id}`, {
                                state: { session: s },
                              })
                            }
                            style={secondaryBtnBase}
                          >
                            <Pencil size={13} />
                            <span>Update</span>
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === s._id}
                            onClick={() => handleDelete(s._id)}
                            style={dangerBtnBase}
                          >
                            <Trash2 size={13} />
                            <span>{deletingId === s._id ? "..." : "Delete"}</span>
                          </button>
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