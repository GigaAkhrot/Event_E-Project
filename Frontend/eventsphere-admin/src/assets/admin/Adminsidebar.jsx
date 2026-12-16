import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Sparkles,
  LayoutDashboard,
  UserPlus,
  CalendarPlus,
  CalendarClock,
  Grid,
  PlusSquare,
  FileEdit,
  Building2,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

const THEME_STORAGE_KEY = "eventsphere-theme";
const THEME_EVENT_NAME = "eventsphere-theme-change";

export function useThemeMode() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    const handleThemeChange = (e) => {
      const nextTheme = e?.detail === "dark" ? "dark" : "light";
      setTheme(nextTheme);
    };

    const handleStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        setTheme(e.newValue === "dark" ? "dark" : "light");
      }
    };

    window.addEventListener(THEME_EVENT_NAME, handleThemeChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(THEME_EVENT_NAME, handleThemeChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
    window.dispatchEvent(new CustomEvent(THEME_EVENT_NAME, { detail: nextTheme }));
  };

  return { theme, isDark: theme === "dark", toggleTheme };
}

export default function Adminsidebar() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useThemeMode();
  const [hoveredItem, setHoveredItem] = useState(null);
  const [activeItem, setActiveItem] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navItems = [
    {
      key: "dashboard",
      label: "Dashboard",
      to: "/admin",
      end: true,
      icon: LayoutDashboard,
    },
    {
      key: "adduser",
      label: "Add User",
      to: "/admin/adduser",
      end: false,
      icon: UserPlus,
    },
    {
      key: "addexpo",
      label: "Add Expo",
      to: "/admin/addexpo",
      end: false,
      icon: CalendarPlus,
    },
    {
      key: "schedule",
      label: "Schedule",
      to: "/admin/schedule",
      end: false,
      icon: CalendarClock,
    },
    {
      key: "showbooths",
      label: "Booths (2D Map)",
      to: "/admin/showbooths",
      end: false,
      icon: Grid,
    },
    {
      key: "addbooth",
      label: "Add Booth",
      to: "/admin/addbooth",
      end: false,
      icon: PlusSquare,
    },
    {
      key: "exhibitorrequests",
      label: "Exhibitor Requests",
      to: "/admin/exhibitor-requests",
      end: false,
      icon: Building2,
    },
    {
      key: "showcompanies",
      label: "Show Companies",
      to: "/admin/companies",
      end: false,
      icon: Building2,
    },
    {
      key: "pageeditor",
      label: "Page Editor",
      to: "/admin/page-editor",
      end: false,
      icon: FileEdit,
    },
    {
      key: "bookbooths",
      label: "Book Booths",
      to: "/admin/bookbooths",
      end: false,
      icon: Grid,
    },
  ];

  const surfaceBg = isDark ? "#0f172a" : "#ffffff";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const getLinkStyle = (isActive, key) => {
    const isHovered = hoveredItem === key;
    const isPressed = activeItem === key;

    const activeBg = isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)";

    const hoverBg = isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.12) 0%, rgba(254, 215, 170, 0.12) 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)";

    return {
      background: isActive ? activeBg : isHovered ? hoverBg : "transparent",
      backgroundSize: "140% 140%",
      backgroundPosition: isHovered || isActive ? "100% 50%" : "0% 50%",
      color: isActive ? (isDark ? "#a7f3d0" : "#0f766e") : textMain,
      border: isActive
        ? isDark
          ? "1px solid rgba(167, 243, 208, 0.45)"
          : "1px solid #99f6e4"
        : isHovered
        ? `1px solid ${borderCol}`
        : "1px solid transparent",
      borderRadius: "10px",
      padding: "10px 14px",
      fontWeight: isActive ? 600 : 500,
      fontSize: "0.92rem",
      textDecoration: "none",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      transition:
        "transform 0.2s ease, box-shadow 0.25s ease, background 0.25s ease, border-color 0.2s ease",
      transform: isPressed
        ? "scale(0.97)"
        : isHovered
        ? "translateX(4px)"
        : "translateX(0px)",
      boxShadow: isActive
        ? isDark
          ? "0 3px 10px rgba(0, 0, 0, 0.35)"
          : "0 3px 10px rgba(167, 243, 208, 0.45)"
        : isHovered
        ? isDark
          ? "0 2px 8px rgba(0, 0, 0, 0.25)"
          : "0 2px 8px rgba(254, 215, 170, 0.45)"
        : "none",
    };
  };

  const themeBtnStyle = {
    background: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: isDark ? "#fed7aa" : "#1e293b",
    borderRadius: "10px",
    padding: "9px 14px",
    fontWeight: 600,
    fontSize: "0.88rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background 0.25s ease",
    transform:
      activeItem === "theme"
        ? "scale(0.97)"
        : hoveredItem === "theme"
        ? "translateY(-1px)"
        : "translateY(0px)",
    boxShadow:
      hoveredItem === "theme"
        ? isDark
          ? "0 6px 14px rgba(0, 0, 0, 0.35)"
          : "0 5px 12px rgba(254, 215, 170, 0.6)"
        : "none",
  };

  const logoutBtnStyle = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.28) 0%, rgba(154, 52, 18, 0.28) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: hoveredItem === "logout" ? "100% 50%" : "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "10px",
    padding: "9px 14px",
    fontWeight: 600,
    fontSize: "0.9rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    transform:
      activeItem === "logout"
        ? "scale(0.97)"
        : hoveredItem === "logout"
        ? "translateY(-2px)"
        : "translateY(0px)",
    boxShadow:
      hoveredItem === "logout"
        ? isDark
          ? "0 6px 14px rgba(0, 0, 0, 0.35)"
          : "0 6px 14px rgba(254, 205, 211, 0.75)"
        : "none",
  };

  const menuContent = (
    <>
      {/* Logo */}
      <div className="d-flex align-items-center gap-2 px-1 mb-2">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
          style={{
            width: "38px",
            height: "38px",
            background: isDark
              ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
              : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
            border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
            color: isDark ? "#a7f3d0" : "#0f766e",
          }}
        >
          <Sparkles size={19} />
        </div>
        <div>
          <h5 className="fw-bold mb-0" style={{ fontSize: "1.05rem", color: textMain }}>
            EventSphere
          </h5>
          <small style={{ fontSize: "0.75rem", color: textSub }}>Admin Panel</small>
        </div>
      </div>

      <hr style={{ borderColor: borderCol, opacity: 1 }} />

      {/* Navigation Links */}
      <ul className="nav flex-column mb-auto gap-2">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isHovered = hoveredItem === item.key;

          return (
            <li className="nav-item" key={item.key}>
              <NavLink
                to={item.to}
                end={item.end}
                onMouseEnter={() => setHoveredItem(item.key)}
                onMouseLeave={() => {
                  setHoveredItem(null);
                  setActiveItem(null);
                }}
                onMouseDown={() => setActiveItem(item.key)}
                onMouseUp={() => setActiveItem(null)}
                style={({ isActive }) => getLinkStyle(isActive, item.key)}
              >
                {({ isActive }) => (
                  <>
                    <IconComponent
                      size={17}
                      style={{
                        color: isActive
                          ? isDark
                            ? "#a7f3d0"
                            : "#0f766e"
                          : textSub,
                        transform: isHovered ? "scale(1.12)" : "scale(1)",
                        transition: "transform 0.2s ease, color 0.2s ease",
                        flexShrink: 0,
                      }}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>

      <hr style={{ borderColor: borderCol, opacity: 1 }} />

      {/* Light / Dark Mode Switch */}
      <button
        type="button"
        onClick={toggleTheme}
        onMouseEnter={() => setHoveredItem("theme")}
        onMouseLeave={() => {
          setHoveredItem(null);
          setActiveItem(null);
        }}
        onMouseDown={() => setActiveItem("theme")}
        onMouseUp={() => setActiveItem(null)}
        className="w-100 mb-2"
        style={themeBtnStyle}
      >
        <span className="d-inline-flex align-items-center gap-2">
          {isDark ? <Sun size={16} color="#fed7aa" /> : <Moon size={16} color="#0f766e" />}
          <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
        </span>
        <span
          className="badge rounded-pill"
          style={{
            backgroundColor: isDark ? "rgba(167, 243, 208, 0.16)" : "#ffffff",
            color: isDark ? "#a7f3d0" : "#334155",
            border: `1px solid ${borderCol}`,
            fontSize: "0.72rem",
          }}
        >
          {isDark ? "ON" : "OFF"}
        </span>
      </button>

      {/* Footer / Logout */}
      <button
        type="button"
        onClick={handleLogout}
        onMouseEnter={() => setHoveredItem("logout")}
        onMouseLeave={() => {
          setHoveredItem(null);
          setActiveItem(null);
        }}
        onMouseDown={() => setActiveItem("logout")}
        onMouseUp={() => setActiveItem(null)}
        className="w-100"
        style={logoutBtnStyle}
      >
        <LogOut
          size={16}
          style={{
            transform: hoveredItem === "logout" ? "translateX(2px)" : "translateX(0px)",
            transition: "transform 0.2s ease",
          }}
        />
        <span>Logout</span>
      </button>
    </>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div
        className="d-md-none p-3 d-flex justify-content-between align-items-center sticky-top border-bottom"
        style={{
          backgroundColor: surfaceBg,
          color: textMain,
          borderColor: borderCol,
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-2"
            style={{
              width: "32px",
              height: "32px",
              background: isDark
                ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
                : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
              border: `1px solid ${borderCol}`,
              color: isDark ? "#a7f3d0" : "#0f766e",
            }}
          >
            <Sparkles size={16} />
          </div>
          <span className="fw-bold" style={{ color: textMain }}>
            EventSphere
          </span>
        </div>

        <button
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
          style={{
            background: isDark
              ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
              : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
            border: `1px solid ${borderCol}`,
            color: textMain,
            borderRadius: "8px",
            padding: "6px 12px",
            fontWeight: 600,
            fontSize: "0.85rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Menu size={16} />
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className="offcanvas offcanvas-start d-md-none"
        tabIndex="-1"
        id="mobileSidebar"
        style={{
          width: "240px",
          backgroundColor: surfaceBg,
          color: textMain,
          borderRight: `1px solid ${borderCol}`,
        }}
      >
        <div className="offcanvas-header border-bottom" style={{ borderColor: borderCol }}>
          <h6 className="offcanvas-title fw-bold mb-0" style={{ color: textMain }}>
            Navigation
          </h6>
          <button
            type="button"
            className="btn btn-sm p-1"
            style={{ color: textSub }}
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="offcanvas-body d-flex flex-column p-3">{menuContent}</div>
      </div>

      {/* Desktop Fixed Sidebar */}
      <div
        className="d-none d-md-flex flex-column flex-shrink-0 p-3 border-end"
        style={{
          width: "240px",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          backgroundColor: surfaceBg,
          color: textMain,
          borderColor: borderCol,
          overflowY: "auto",
          transition: "background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease",
        }}
      >
        {menuContent}
      </div>
    </>
  );
}