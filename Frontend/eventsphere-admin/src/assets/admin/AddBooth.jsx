import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  PlusSquare,
  ArrowLeft,
  Hash,
  DollarSign,
  Layers,
  Maximize2,
  Grid,
  Flag,
  Plus,
  RotateCcw,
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

export default function AddBooth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isDark } = useThemeMode();

  const queryExpoId = searchParams.get("expoId") || "";
  const queryRow = Number(searchParams.get("row") ?? 0);
  const queryCol = Number(searchParams.get("col") ?? 0);

  const [expos, setExpos] = useState([]);
  const [loadingExpos, setLoadingExpos] = useState(true);

  const [formData, setFormData] = useState({
    expoId: queryExpoId,
    boothNumber:
      searchParams.get("row") !== null && searchParams.get("col") !== null
        ? `B-${queryRow + 1}${queryCol + 1}`
        : "",
    zone: "Standard",
    size: "10x10 ft",
    price: 15000,
    row: Number.isNaN(queryRow) ? 0 : Math.max(0, queryRow),
    col: Number.isNaN(queryCol) ? 0 : Math.max(0, queryCol),
    status: "available",
  });

  // Bulk Row Setup State
  const [bulkRow, setBulkRow] = useState(0);
  const [bulkCount, setBulkCount] = useState(4);
  const [bulkZone, setBulkZone] = useState("Standard");
  const [bulkSize, setBulkSize] = useState("10x10 ft");
  const [bulkPrice, setBulkPrice] = useState(15000);

  const [saving, setSaving] = useState(false);
  const [bulkSaving, setBulkSaving] = useState(false);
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

  useEffect(() => {
    const loadExpos = async () => {
      setLoadingExpos(true);
      try {
        const res = await fetch(EXPOS_API);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);

        if (list.length > 0) {
          setFormData((prev) => ({
            ...prev,
            expoId: prev.expoId || list[0]._id,
          }));
        }
      } catch {
        setError("Unable to load expos list from server.");
      } finally {
        setLoadingExpos(false);
      }
    };
    loadExpos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "row" || name === "col" ? Number(value) : value,
    }));
    if (error) setError("");
  };

  const handleReset = () => {
    setFormData((prev) => ({
      expoId: prev.expoId || (expos[0]?._id ?? ""),
      boothNumber: "",
      zone: "Standard",
      size: "10x10 ft",
      price: 15000,
      row: 0,
      col: 0,
      status: "available",
    }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.expoId) {
      setError("Please select an expo.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      expoId: formData.expoId,
      boothNumber: formData.boothNumber.trim(),
      zone: formData.zone,
      size: formData.size.trim() || "10x10 ft",
      price: Number(formData.price),
      coordinates: {
        row: Number(formData.row),
        col: Number(formData.col),
      },
      status: formData.status,
    };

    try {
      const res = await fetch(`${BOOTHS_API}/create`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Unable to create booth.");
      } else {
        setSuccess(data.message || "Booth created successfully!");
        navigate("/admin/showbooths");
      }
    } catch {
      setError("Unable to connect to server while creating booth.");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!formData.expoId) {
      setError("Please select an expo first.");
      return;
    }

    const count = Math.max(1, Math.min(20, Number(bulkCount) || 1));
    const rowNum = Math.max(0, Number(bulkRow) || 0);

    const boothsPayload = Array.from({ length: count }, (_, idx) => ({
      boothNumber: `R${rowNum + 1}-B${idx + 1}`,
      zone: bulkZone,
      size: bulkSize.trim() || "10x10 ft",
      price: Number(bulkPrice) || 0,
      coordinates: { row: rowNum, col: idx },
      status: "available",
    }));

    setBulkSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${BOOTHS_API}/bulk-create`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          expoId: formData.expoId,
          booths: boothsPayload,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error || "Bulk booth creation failed.");
      } else {
        setSuccess(data.message || `${count} booths created successfully!`);
        navigate("/admin/showbooths");
      }
    } catch {
      setError("Unable to connect to server during bulk creation.");
    } finally {
      setBulkSaving(false);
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
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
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
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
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
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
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
                <PlusSquare size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Add New Booth
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Place single booth on 2D grid or generate a row
                </small>
              </div>
            </div>

            <Link
              to="/admin/showbooths"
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
              <span>Back to Floor Plan</span>
            </Link>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Single Booth Form Card */}
        <div
          className="card border mb-4"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 p-md-5">
            <h6 className="fw-bold mb-3" style={{ color: textMain }}>
              Single Booth Details
            </h6>

            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Expo *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <Grid size={16} />
                    </span>
                    <select
                      name="expoId"
                      className="form-select"
                      style={inputStyle}
                      value={formData.expoId}
                      onChange={handleChange}
                      disabled={loadingExpos}
                      required
                    >
                      <option value="">Select Expo</option>
                      {expos.map((ex) => (
                        <option key={ex._id} value={ex._id}>
                          {ex.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Booth Number *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <Hash size={16} />
                    </span>
                    <input
                      type="text"
                      name="boothNumber"
                      className="form-control"
                      style={inputStyle}
                      placeholder="e.g. A-101"
                      value={formData.boothNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Zone
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <Layers size={16} />
                    </span>
                    <select
                      name="zone"
                      className="form-select"
                      style={inputStyle}
                      value={formData.zone}
                      onChange={handleChange}
                    >
                      <option value="Standard">Standard</option>
                      <option value="VIP">VIP</option>
                      <option value="Corner">Corner</option>
                      <option value="Entrance">Entrance</option>
                    </select>
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Size
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <Maximize2 size={16} />
                    </span>
                    <input
                      type="text"
                      name="size"
                      className="form-control"
                      style={inputStyle}
                      placeholder="10x10 ft"
                      value={formData.size}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Price (PKR) *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={mintAddonStyle}>
                      <DollarSign size={16} />
                    </span>
                    <input
                      type="number"
                      name="price"
                      min={0}
                      className="form-control"
                      style={inputStyle}
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Grid Row (0-based) *
                  </label>
                  <input
                    type="number"
                    name="row"
                    min={0}
                    className="form-control"
                    style={inputStyle}
                    value={formData.row}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Grid Col (0-based) *
                  </label>
                  <input
                    type="number"
                    name="col"
                    min={0}
                    className="form-control"
                    style={inputStyle}
                    value={formData.col}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Status
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={peachAddonStyle}>
                      <Flag size={16} />
                    </span>
                    <select
                      name="status"
                      className="form-select"
                      style={inputStyle}
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="booked">Booked</option>
                      <option value="blocked">Blocked</option>
                    </select>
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
                  <span>{saving ? "Saving Booth..." : "Save Booth"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bulk Row Setup Card */}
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
              Quick Row Bulk Setup (Create Multiple Booths in One Row)
            </h6>

            <form onSubmit={handleBulkSubmit}>
              <div className="row g-3 align-items-end">
                <div className="col-md-2">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Row (0-based)
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="form-control"
                    style={inputStyle}
                    value={bulkRow}
                    onChange={(e) => setBulkRow(Number(e.target.value))}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Booth Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    className="form-control"
                    style={inputStyle}
                    value={bulkCount}
                    onChange={(e) => setBulkCount(Number(e.target.value))}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Zone
                  </label>
                  <select
                    className="form-select"
                    style={inputStyle}
                    value={bulkZone}
                    onChange={(e) => setBulkZone(e.target.value)}
                  >
                    <option value="Standard">Standard</option>
                    <option value="VIP">VIP</option>
                    <option value="Corner">Corner</option>
                    <option value="Entrance">Entrance</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Size
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    value={bulkSize}
                    onChange={(e) => setBulkSize(e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold" style={{ color: labelColor }}>
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="form-control"
                    style={inputStyle}
                    value={bulkPrice}
                    onChange={(e) => setBulkPrice(Number(e.target.value))}
                  />
                </div>
                <div className="col-md-2">
                  <button
                    type="submit"
                    disabled={bulkSaving}
                    className="w-100"
                    style={submitBtnBase}
                  >
                    <Plus size={15} />
                    <span>{bulkSaving ? "Adding..." : "Create Row"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}