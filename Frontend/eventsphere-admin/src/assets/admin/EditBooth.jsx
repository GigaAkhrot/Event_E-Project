import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  SquarePen,
  ArrowLeft,
  Hash,
  DollarSign,
  Layers,
  Maximize2,
  Flag,
  Save,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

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

function mapBoothToForm(b) {
  return {
    boothNumber: b?.boothNumber || "",
    zone: b?.zone || "Standard",
    size: b?.size || "10x10 ft",
    price: b?.price ?? 0,
    row: b?.coordinates?.row ?? 0,
    col: b?.coordinates?.col ?? 0,
    status: b?.status || "available",
  };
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

export default function EditBooth() {
  const { boothId } = useParams();
  const navigate = useNavigate();
  const locationState = useLocation();
  const { isDark } = useThemeMode();

  const passedBooth = locationState.state?.booth || null;

  const [formData, setFormData] = useState(() =>
    passedBooth
      ? mapBoothToForm(passedBooth)
      : {
          boothNumber: "",
          zone: "Standard",
          size: "10x10 ft",
          price: 0,
          row: 0,
          col: 0,
          status: "available",
        }
  );

  const [fetching, setFetching] = useState(!passedBooth);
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

  useEffect(() => {
    if (!boothId) {
      setFetching(false);
      setError("Missing booth ID.");
      return;
    }

    const controller = new AbortController();

    const fetchBooth = async () => {
      if (!passedBooth) setFetching(true);
      setError("");

      try {
        const res = await fetch(`${BOOTHS_API}/${boothId}`, {
          headers: getAuthHeaders(),
          signal: controller.signal,
        });

        let data = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }

        const b = data.booth || data.data || (data._id ? data : null);

        if (!res.ok || !b) {
          if (!passedBooth) {
            setError(
              data.message || data.error || `Booth not found (HTTP ${res.status}).`
            );
          }
        } else {
          setFormData(mapBoothToForm(b));
        }
      } catch (err) {
        if (err?.name !== "AbortError" && !passedBooth) {
          setError(
            `Unable to connect to server while loading booth (${err?.message || "network error"}).`
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setFetching(false);
        }
      }
    };

    fetchBooth();
    return () => controller.abort();
  }, [boothId, passedBooth]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "row" || name === "col" ? Number(value) : value,
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!boothId) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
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
      const res = await fetch(`${BOOTHS_API}/${boothId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) {
        setError(data.message || data.error || `Unable to update booth (HTTP ${res.status}).`);
      } else {
        setSuccess(data.message || "Booth updated successfully!");
        navigate("/admin/showbooths");
      }
    } catch {
      setError("Unable to connect to server while updating booth.");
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
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const cancelBtnBase = {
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
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const updateBtnBase = {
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
                <SquarePen size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Edit Booth
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Update booth position, zone, pricing & status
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

        {/* Form Card */}
        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 p-md-5">
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {success && <div className="alert alert-success py-2 small">{success}</div>}

            {fetching ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading booth details...
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Booth Number *</label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <Hash size={16} />
                      </span>
                      <input
                        type="text"
                        name="boothNumber"
                        className="form-control"
                        style={inputStyle}
                        value={formData.boothNumber}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Price (PKR) *</label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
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
                    <label className="form-label small fw-semibold">Zone</label>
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
                    <label className="form-label small fw-semibold">Size</label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <Maximize2 size={16} />
                      </span>
                      <input
                        type="text"
                        name="size"
                        className="form-control"
                        style={inputStyle}
                        value={formData.size}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Status</label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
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

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Grid Row (0-based) *</label>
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

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Grid Col (0-based) *</label>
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
                </div>

                <hr className="my-4" style={{ borderColor: borderCol, opacity: 1 }} />

                <div className="d-flex flex-wrap justify-content-end gap-2">
                  <Link
                    to="/admin/showbooths"
                    onMouseEnter={() => setHoveredKey("cancel")}
                    onMouseLeave={() => {
                      setHoveredKey(null);
                      setActiveKey(null);
                    }}
                    onMouseDown={() => setActiveKey("cancel")}
                    onMouseUp={() => setActiveKey(null)}
                    style={getAnimStyle(
                      cancelBtnBase,
                      hoveredKey === "cancel",
                      activeKey === "cancel",
                      isDark
                        ? "0 5px 12px rgba(0,0,0,0.4)"
                        : "0 5px 12px rgba(254,205,211,0.75)"
                    )}
                  >
                    <span>Cancel</span>
                  </Link>

                  <button
                    type="submit"
                    disabled={saving}
                    onMouseEnter={() => setHoveredKey("update")}
                    onMouseLeave={() => {
                      setHoveredKey(null);
                      setActiveKey(null);
                    }}
                    onMouseDown={() => setActiveKey("update")}
                    onMouseUp={() => setActiveKey(null)}
                    style={getAnimStyle(
                      updateBtnBase,
                      hoveredKey === "update",
                      activeKey === "update",
                      isDark
                        ? "0 6px 16px rgba(0,0,0,0.45)"
                        : "0 6px 16px rgba(254,215,170,0.75)"
                    )}
                  >
                    <Save size={16} />
                    <span>{saving ? "Updating..." : "Update Booth"}</span>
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