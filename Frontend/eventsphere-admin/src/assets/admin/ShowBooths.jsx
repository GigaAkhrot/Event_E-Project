import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Grid,
  LayoutList,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const EXPOS_API = "http://localhost:5000/expos";
const BOOTHS_API = "http://localhost:5000/booth";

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

export default function ShowBooths() {
  const { isDark } = useThemeMode();

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [booths, setBooths] = useState([]);

  const [loadingExpos, setLoadingExpos] = useState(true);
  const [loadingBooths, setLoadingBooths] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [viewMode, setViewMode] = useState("2d"); // "2d" | "list"
  const [statusFilter, setStatusFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");

  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  useEffect(() => {
    const loadExpos = async () => {
      setLoadingExpos(true);
      setError("");
      try {
        const res = await fetch(EXPOS_API);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);
        if (list.length > 0) {
          setSelectedExpoId((prev) => prev || list[0]._id);
        }
      } catch {
        setError("Unable to load expos list from server.");
      } finally {
        setLoadingExpos(false);
      }
    };
    loadExpos();
  }, []);

  const fetchBooths = async (expoId = selectedExpoId) => {
    if (!expoId) {
      setBooths([]);
      return;
    }
    setLoadingBooths(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (zoneFilter !== "all") params.set("zone", zoneFilter);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await fetch(`${BOOTHS_API}/expo/${expoId}${queryString}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Unable to load booths.");
        setBooths([]);
      } else {
        setBooths(data.booths || []);
      }
    } catch {
      setError("Server error while fetching booths.");
    } finally {
      setLoadingBooths(false);
    }
  };

  useEffect(() => {
    fetchBooths(selectedExpoId);
  }, [selectedExpoId, statusFilter, zoneFilter]);

  const { rowsCount, colsCount, boothMap } = useMemo(() => {
    const map = new Map();
    let maxRow = 2;
    let maxCol = 3;

    for (const b of booths) {
      const r = Number(b.coordinates?.row ?? 0);
      const c = Number(b.coordinates?.col ?? 0);
      map.set(`${r}-${c}`, b);
      if (r + 1 > maxRow) maxRow = r + 1;
      if (c + 1 > maxCol) maxCol = c + 1;
    }

    return {
      rowsCount: Math.min(Math.max(maxRow, 3), 10),
      colsCount: Math.min(Math.max(maxCol, 4), 8),
      boothMap: map,
    };
  }, [booths]);

  const handleDeleteBooth = async (boothId) => {
    if (!boothId || deletingId) return;
    setDeletingId(boothId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${BOOTHS_API}/${boothId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to delete booth.");
      } else {
        setSuccess(data.message || "Booth deleted successfully!");
        await fetchBooths(selectedExpoId);
      }
    } catch {
      setError("Unable to connect to server while deleting booth.");
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusCardStyle = (status) => {
    const base = {
      borderRadius: "10px",
      padding: "9px",
      border: `1px solid ${borderCol}`,
      minHeight: "94px",
      minWidth: 0,
      transition: "transform 0.18s ease, box-shadow 0.2s ease",
    };

    if (status === "booked") {
      return {
        ...base,
        background: isDark
          ? "linear-gradient(135deg, rgba(254, 215, 170, 0.22) 0%, rgba(154, 52, 18, 0.28) 100%)"
          : "linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)",
        color: isDark ? "#fed7aa" : "#9a3412",
      };
    }
    if (status === "reserved") {
      return {
        ...base,
        background: isDark
          ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.16) 100%)"
          : "linear-gradient(135deg, #d1fae5 0%, #fff7ed 100%)",
        color: isDark ? "#a7f3d0" : "#0f766e",
      };
    }
    if (status === "blocked") {
      return {
        ...base,
        backgroundColor: isDark ? "#1e293b" : "#f1f5f9",
        color: textSub,
        opacity: 0.78,
      };
    }
    return {
      ...base,
      backgroundColor: isDark ? "#0f172a" : "#ffffff",
      color: textMain,
    };
  };

  const primaryBtnBase = {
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
    gap: "7px",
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
    padding: "8px 14px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const dangerBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.28) 0%, rgba(154, 52, 18, 0.28) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "8px",
    padding: "4px 9px",
    fontWeight: 600,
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
        overflowX: "hidden",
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
                <Grid size={21} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  2D Expo Floor Plan & Booths
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — View 2D booth layout & manage booths
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select
                className="form-select form-select-sm fw-semibold"
                style={{ ...inputStyle, minWidth: "190px", borderRadius: "8px" }}
                value={selectedExpoId}
                onChange={(e) => setSelectedExpoId(e.target.value)}
                disabled={loadingExpos}
              >
                {loadingExpos ? (
                  <option value="">Loading Expos...</option>
                ) : expos.length === 0 ? (
                  <option value="">No Expos Found</option>
                ) : (
                  expos.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.title} {ex.location ? `(${ex.location})` : ""}
                    </option>
                  ))
                )}
              </select>

              <Link
                to={`/admin/addbooth${selectedExpoId ? `?expoId=${selectedExpoId}` : ""}`}
                onMouseEnter={() => setHoveredKey("addbooth")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("addbooth")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  primaryBtnBase,
                  hoveredKey === "addbooth",
                  activeKey === "addbooth",
                  isDark
                    ? "0 5px 14px rgba(0,0,0,0.45)"
                    : "0 5px 14px rgba(254,215,170,0.75)"
                )}
              >
                <Plus size={15} />
                <span>Add Booth</span>
              </Link>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Floor Plan & List Card */}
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
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex flex-wrap gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ ...inputStyle, width: "140px", borderRadius: "8px" }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="booked">Booked</option>
                  <option value="blocked">Blocked</option>
                </select>

                <select
                  className="form-select form-select-sm"
                  style={{ ...inputStyle, width: "140px", borderRadius: "8px" }}
                  value={zoneFilter}
                  onChange={(e) => setZoneFilter(e.target.value)}
                >
                  <option value="all">All Zones</option>
                  <option value="VIP">VIP</option>
                  <option value="Standard">Standard</option>
                  <option value="Corner">Corner</option>
                  <option value="Entrance">Entrance</option>
                </select>
              </div>

              <div className="d-flex align-items-center gap-2">
                {/* View Switch */}
                <div
                  className="btn-group"
                  style={{
                    border: `1px solid ${borderCol}`,
                    borderRadius: "8px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("2d")}
                    style={{
                      background:
                        viewMode === "2d"
                          ? isDark
                            ? "linear-gradient(135deg, rgba(167, 243, 208, 0.25) 0%, rgba(254, 215, 170, 0.25) 100%)"
                            : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
                          : cardBg,
                      color: textMain,
                      border: "none",
                      padding: "6px 12px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      cursor: "pointer",
                    }}
                  >
                    <Grid size={14} />
                    <span>2D Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    style={{
                      background:
                        viewMode === "list"
                          ? isDark
                            ? "linear-gradient(135deg, rgba(167, 243, 208, 0.25) 0%, rgba(254, 215, 170, 0.25) 100%)"
                            : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
                          : cardBg,
                      color: textMain,
                      border: "none",
                      borderLeft: `1px solid ${borderCol}`,
                      padding: "6px 12px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      cursor: "pointer",
                    }}
                  >
                    <LayoutList size={14} />
                    <span>List</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => fetchBooths(selectedExpoId)}
                  style={{ ...secondaryBtnBase, padding: "6px 12px", fontSize: "0.82rem" }}
                >
                  <RefreshCw size={14} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {loadingBooths ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading floor plan booths...
              </div>
            ) : viewMode === "2d" ? (
              /* 2D FLOOR PLAN GRID */
              <div className="table-responsive">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${colsCount}, minmax(105px, 1fr))`,
                    gap: "10px",
                    width: "100%",
                  }}
                >
                  {Array.from({ length: rowsCount }).map((_, rIdx) =>
                    Array.from({ length: colsCount }).map((__, cIdx) => {
                      const booth = boothMap.get(`${rIdx}-${cIdx}`);

                      if (!booth) {
                        return (
                          <Link
                            key={`${rIdx}-${cIdx}`}
                            to={`/admin/addbooth?expoId=${selectedExpoId}&row=${rIdx}&col=${cIdx}`}
                            title={`Add Booth at Row ${rIdx + 1}, Col ${cIdx + 1}`}
                            style={{
                              minHeight: "94px",
                              minWidth: 0,
                              borderRadius: "10px",
                              border: `1px dashed ${borderCol}`,
                              backgroundColor: subtleBg,
                              color: textSub,
                              textDecoration: "none",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "3px",
                              fontSize: "0.75rem",
                            }}
                          >
                            <Plus size={14} />
                            <span>
                              R{rIdx + 1}·C{cIdx + 1}
                            </span>
                          </Link>
                        );
                      }

                      return (
                        <div
                          key={booth._id}
                          style={getStatusCardStyle(booth.status)}
                          className="d-flex flex-column justify-content-between"
                        >
                          <div className="d-flex align-items-center justify-content-between gap-1">
                            <span className="fw-bold small text-truncate">
                              {booth.boothNumber}
                            </span>
                            <span
                              className="badge text-truncate"
                              style={{
                                maxWidth: "60px",
                                fontSize: "0.64rem",
                                backgroundColor: isDark
                                  ? "rgba(15, 23, 42, 0.55)"
                                  : "rgba(255, 255, 255, 0.85)",
                                color: textMain,
                                border: `1px solid ${borderCol}`,
                              }}
                            >
                              {booth.zone}
                            </span>
                          </div>

                          <div className="my-1" style={{ fontSize: "0.72rem" }}>
                            <div className="text-uppercase fw-semibold">{booth.status}</div>
                            <div style={{ opacity: 0.85 }}>
                              PKR {Number(booth.price || 0).toLocaleString()}
                            </div>
                          </div>

                          <div className="d-flex align-items-center justify-content-between gap-1 pt-1">
                            <Link
                              to={`/admin/editbooth/${booth._id}`}
                              style={{
                                ...secondaryBtnBase,
                                padding: "2px 7px",
                                fontSize: "0.7rem",
                              }}
                            >
                              <Pencil size={11} />
                              <span>Edit</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleDeleteBooth(booth._id)}
                              disabled={deletingId === booth._id}
                              style={{ ...dangerBtnBase, padding: "2px 7px", fontSize: "0.7rem" }}
                              title="Delete Booth"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              /* LIST VIEW */
              <div className="table-responsive">
                <table
                  className="table table-sm align-middle mb-0"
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
                    <tr style={{ backgroundColor: subtleBg, fontSize: "0.78rem" }}>
                      <th className="py-2">Booth</th>
                      <th className="py-2">Zone & Size</th>
                      <th className="py-2">Grid</th>
                      <th className="py-2">Price</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {booths.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 small" style={{ color: textSub }}>
                          No booths found for this expo.
                        </td>
                      </tr>
                    ) : (
                      booths.map((b) => (
                        <tr key={b._id}>
                          <td className="fw-semibold small">
                            <div>{b.boothNumber}</div>
                            {b.boothDetails?.companyName && (
                              <small style={{ color: textSub }}>
                                {b.boothDetails.companyName}
                              </small>
                            )}
                          </td>
                          <td className="small">
                            <div>{b.zone}</div>
                            <small style={{ color: textSub }}>{b.size}</small>
                          </td>
                          <td className="small" style={{ color: textSub }}>
                            R{(b.coordinates?.row ?? 0) + 1} · C{(b.coordinates?.col ?? 0) + 1}
                          </td>
                          <td className="small fw-semibold">
                            PKR {Number(b.price || 0).toLocaleString()}
                          </td>
                          <td>
                            <span
                              className="badge rounded-pill px-2 py-1"
                              style={{
                                fontSize: "0.72rem",
                                backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
                                color: isDark ? "#a7f3d0" : "#0f766e",
                                border: `1px solid ${borderCol}`,
                              }}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <Link
                                to={`/admin/editbooth/${b._id}`}
                                style={{
                                  ...secondaryBtnBase,
                                  padding: "4px 9px",
                                  fontSize: "0.78rem",
                                }}
                              >
                                <Pencil size={12} />
                                <span>Edit</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteBooth(b._id)}
                                disabled={deletingId === b._id}
                                style={dangerBtnBase}
                              >
                                <Trash2 size={12} />
                                <span>{deletingId === b._id ? "..." : "Del"}</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}