import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  UserPen,
  LogIn,
  LogOut,
  Shield,
  Mail,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function Adminheader() {
  const navigate = useNavigate();
  const { isDark } = useThemeMode();

  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [pressed, setPressed] = useState(null);

  const boxRef = useRef(null);

  const isLoggedIn = Boolean(localStorage.getItem("token") || currentUser);

  useEffect(() => {
    const syncAuth = () => setCurrentUser(getStoredUser());
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setOpen(false);
    navigate("/login");
  };

  const surfaceBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const iconBtnStyle = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.2) 0%, rgba(254, 215, 170, 0.2) 100%)"
      : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
    border: `1px solid ${
      hovered === "auth" || open
        ? isDark
          ? "rgba(167, 243, 208, 0.5)"
          : "#99f6e4"
        : borderCol
    }`,
    color: textMain,
    borderRadius: "999px",
    padding: "6px 12px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    textDecoration: "none",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, border-color 0.2s ease",
    transform:
      pressed === "auth"
        ? "scale(0.96)"
        : hovered === "auth"
        ? "translateY(-1px)"
        : "translateY(0px)",
    boxShadow:
      hovered === "auth" || open
        ? isDark
          ? "0 5px 14px rgba(0, 0, 0, 0.35)"
          : "0 4px 12px rgba(254, 215, 170, 0.65)"
        : "none",
  };

  const updateProfileBtnStyle = {
    background:
      hovered === "profile-update"
        ? isDark
          ? "linear-gradient(135deg, rgba(167, 243, 208, 0.26) 0%, rgba(254, 215, 170, 0.26) 100%)"
          : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
        : isDark
        ? "rgba(30, 41, 59, 0.75)"
        : "#f8fafc",
    color: textMain,
    border: `1px solid ${
      hovered === "profile-update"
        ? isDark
          ? "rgba(167, 243, 208, 0.45)"
          : "#99f6e4"
        : borderCol
    }`,
    borderRadius: "8px",
    padding: "7px 10px",
    width: "100%",
    fontWeight: 600,
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.18s ease, background 0.2s ease, border-color 0.2s ease",
    transform:
      pressed === "profile-update"
        ? "scale(0.97)"
        : hovered === "profile-update"
        ? "translateX(2px)"
        : "none",
  };

  return (
    <header
      className="border-bottom px-3 px-md-4 py-2 d-flex align-items-center justify-content-between sticky-top"
      style={{
        backgroundColor: surfaceBg,
        borderColor: borderCol,
        color: textMain,
        zIndex: 1020,
        transition: "background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease",
      }}
    >
      {/* Left Brand / Title */}
      <div className="d-flex align-items-center gap-2">
        <Sparkles size={17} style={{ color: isDark ? "#a7f3d0" : "#0f766e" }} />
        <span className="fw-semibold" style={{ fontSize: "0.95rem", color: textMain }}>
          EventSphere Admin
        </span>
      </div>

      {/* Right Side Login / User Icon */}
      <div className="position-relative" ref={boxRef}>
        {isLoggedIn ? (
          <>
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              onMouseEnter={() => setHovered("auth")}
              onMouseLeave={() => {
                setHovered(null);
                setPressed(null);
              }}
              onMouseDown={() => setPressed("auth")}
              onMouseUp={() => setPressed(null)}
              style={iconBtnStyle}
              title="Account"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{
                  width: "28px",
                  height: "28px",
                  backgroundColor: isDark ? "#0f172a" : "#ffffff",
                  color: isDark ? "#a7f3d0" : "#0f766e",
                  border: `1px solid ${borderCol}`,
                }}
              >
                <User size={15} />
              </span>
              <span className="fw-semibold small d-none d-sm-inline" style={{ color: textMain }}>
                {currentUser?.name || "Admin"}
              </span>
              <ChevronDown
                size={14}
                style={{
                  color: textSub,
                  transform: open ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              />
            </button>

            {open && (
              <div
                className="position-absolute end-0 mt-2 p-2 border shadow"
                style={{
                  width: "240px",
                  backgroundColor: surfaceBg,
                  borderColor: borderCol,
                  borderRadius: "12px",
                  zIndex: 1050,
                }}
              >
                <div
                  className="p-2 mb-2 rounded-2"
                  style={{ backgroundColor: subtleBg, border: `1px solid ${borderCol}` }}
                >
                  <div className="fw-semibold small" style={{ color: textMain }}>
                    {currentUser?.name || "Admin"}
                  </div>
                  {currentUser?.email && (
                    <div
                      className="d-flex align-items-center gap-1 mt-1"
                      style={{ fontSize: "0.75rem", color: textSub }}
                    >
                      <Mail size={12} />
                      <span className="text-truncate">{currentUser.email}</span>
                    </div>
                  )}
                  <div
                    className="d-flex align-items-center gap-1 mt-1 text-capitalize"
                    style={{ fontSize: "0.74rem", color: isDark ? "#a7f3d0" : "#0f766e" }}
                  >
                    <Shield size={12} />
                    <span>{currentUser?.role || "admin"}</span>
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate("/admin/update-profile");
                    }}
                    onMouseEnter={() => setHovered("profile-update")}
                    onMouseLeave={() => {
                      setHovered(null);
                      setPressed(null);
                    }}
                    onMouseDown={() => setPressed("profile-update")}
                    onMouseUp={() => setPressed(null)}
                    style={updateProfileBtnStyle}
                  >
                    <UserPen
                      size={15}
                      style={{ color: isDark ? "#a7f3d0" : "#0f766e", flexShrink: 0 }}
                    />
                    <span>Update Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    onMouseEnter={() => setHovered("logout")}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      background:
                        hovered === "logout"
                          ? isDark
                            ? "rgba(159, 18, 57, 0.35)"
                            : "#ffe4e6"
                          : isDark
                          ? "rgba(159, 18, 57, 0.22)"
                          : "#fff1f2",
                      color: isDark ? "#fecdd3" : "#9f1239",
                      border: isDark
                        ? "1px solid rgba(251, 113, 133, 0.35)"
                        : "1px solid #fecdd3",
                      borderRadius: "8px",
                      padding: "7px 10px",
                      width: "100%",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "7px",
                      cursor: "pointer",
                    }}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Link
            to="/login"
            onMouseEnter={() => setHovered("auth")}
            onMouseLeave={() => {
              setHovered(null);
              setPressed(null);
            }}
            onMouseDown={() => setPressed("auth")}
            onMouseUp={() => setPressed(null)}
            style={iconBtnStyle}
            title="Login"
          >
            <LogIn size={16} style={{ color: isDark ? "#a7f3d0" : "#0f766e" }} />
            <span className="fw-semibold small" style={{ color: textMain }}>
              Login
            </span>
          </Link>
        )}
      </div>
    </header>
  );
}