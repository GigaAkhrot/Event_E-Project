import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  UserCog,
  ArrowLeft,
  User,
  Mail,
  Lock,
  Shield,
  CheckCircle2,
  Save,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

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

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useThemeMode();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "attendee",
    isVerified: false,
  });

  const [fetching, setFetching] = useState(true);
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
    const fetchUserById = async () => {
      setFetching(true);
      setError("");
      try {
        const res = await fetch(`http://localhost:5000/register/${id}`);
        const data = await res.json();

        if (res.ok && data.success && data.user) {
          setFormData({
            name: data.user.name || "",
            email: data.user.email || "",
            password: "",
            role: data.user.role || "attendee",
            isVerified: Boolean(data.user.isVerified),
          });
        } else {
          // Fallback: agar backend par single GET /:id route na ho to list se user dhoond lein
          const listRes = await fetch("http://localhost:5000/register");
          const listData = await listRes.json();
          const found = (listData.users || []).find((u) => u._id === id);

          if (!found) {
            setError(data.message || "User nahi mila.");
          } else {
            setFormData({
              name: found.name || "",
              email: found.email || "",
              password: "",
              role: found.role || "attendee",
              isVerified: Boolean(found.isVerified),
            });
          }
        }
      } catch (err) {
        setError("Server se connect nahi ho saka. Backend check karein.");
      } finally {
        setFetching(false);
      }
    };

    if (id) fetchUserById();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "isVerified" ? value === "true" : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password && formData.password.length < 8) {
      setError("Naya password kam az kam 8 characters ka hona chahiye.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
      isVerified: formData.isVerified,
    };

    if (formData.password.trim()) {
      payload.password = formData.password;
    }

    setSaving(true);
    try {
      const res = await fetch(`http://localhost:5000/register/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "User update nahi ho saka.");
      } else {
        setSuccess(data.message || "User details successfully update ho gayin!");
        navigate("/admin/showuser");
      }
    } catch (err) {
      setError("Update karte waqt server se connect nahi ho saka.");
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
    boxShadow: isDark
      ? "0 2px 6px rgba(0, 0, 0, 0.3)"
      : "0 2px 6px rgba(203, 213, 225, 0.4)",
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
    boxShadow: isDark
      ? "0 2px 8px rgba(0, 0, 0, 0.3)"
      : "0 2px 8px rgba(254, 205, 211, 0.45)",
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
    boxShadow: isDark
      ? "0 3px 10px rgba(0, 0, 0, 0.35)"
      : "0 3px 10px rgba(167, 243, 208, 0.45)",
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
        {/* Top Admin Header Card */}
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
                <UserCog size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Edit User
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin Panel — Update account details, role & verification
                </small>
              </div>
            </div>

            <div>
              <Link
                to="/admin/showuser"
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
                    ? "0 6px 14px rgba(0, 0, 0, 0.4)"
                    : "0 6px 14px rgba(254, 215, 170, 0.65)"
                )}
              >
                <ArrowLeft size={15} />
                <span>Back to Users</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Edit User Form Card */}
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
                Loading user details...
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  {/* Full Name */}
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Full Name
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <User size={16} />
                      </span>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        style={inputStyle}
                        placeholder="Enter user full name"
                        value={formData.name}
                        onChange={handleChange}
                        minLength={2}
                        maxLength={80}
                        required
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Email Address
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <Mail size={16} />
                      </span>
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        style={inputStyle}
                        placeholder="user@eventsphere.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* New Password (Optional) */}
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      New Password <span style={{ color: textSub }}>(Optional)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <Lock size={16} />
                      </span>
                      <input
                        type="password"
                        name="password"
                        className="form-control"
                        style={inputStyle}
                        placeholder="Leave blank to keep current"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Assign Role
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <Shield size={16} />
                      </span>
                      <select
                        name="role"
                        className="form-select"
                        style={inputStyle}
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="attendee">Attendee</option>
                        <option value="exhibitor">Exhibitor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  {/* Verification Status */}
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Account Status
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <CheckCircle2 size={16} />
                      </span>
                      <select
                        name="isVerified"
                        className="form-select"
                        style={inputStyle}
                        value={String(formData.isVerified)}
                        onChange={handleChange}
                      >
                        <option value="true">Verified</option>
                        <option value="false">Unverified</option>
                      </select>
                    </div>
                  </div>
                </div>

                <hr className="my-4" style={{ borderColor: borderCol, opacity: 1 }} />

                {/* Action Buttons */}
                <div className="d-flex flex-wrap justify-content-end gap-2">
                  <Link
                    to="/admin/showuser"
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
                        ? "0 5px 12px rgba(0, 0, 0, 0.4)"
                        : "0 5px 12px rgba(254, 205, 211, 0.75)"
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
                        ? "0 6px 16px rgba(0, 0, 0, 0.45)"
                        : "0 6px 16px rgba(254, 215, 170, 0.75)"
                    )}
                  >
                    <Save size={16} />
                    <span>{saving ? "Updating..." : "Update User"}</span>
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