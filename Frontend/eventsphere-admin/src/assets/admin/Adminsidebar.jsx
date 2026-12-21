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
  Briefcase,
  BookmarkCheck,
  MessageSquare,
  Home,
  Calendar,
  LogOut,
  LogIn,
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

const ADMIN_ITEMS = [
  { key: "dashboard", label: "Dashboard", to: "/admin", end: true, icon: LayoutDashboard },
  { key: "adduser", label: "Add User", to: "/admin/adduser", icon: UserPlus },
  { key: "addexpo", label: "Add Expo", to: "/admin/addexpo", icon: CalendarPlus },
  { key: "schedule", label: "Schedule", to: "/admin/schedule", icon: CalendarClock },
  { key: "addbooth", label: "Add Booth", to: "/admin/addbooth", icon: PlusSquare },
  { key: "showbooths", label: "Show Booths", to: "/admin/showbooths", icon: Grid },
  { key: "requests", label: "Exhibitor Requests", to: "/admin/exhibitor-requests", icon: Building2 },
  { key: "companies", label: "Show Companies", to: "/admin/companies", icon: Briefcase },
  { key: "messages", label: "Messages", to: "/admin/messages", icon: MessageSquare },
  { key: "pageeditor", label: "Page Editor", to: "/admin/page-editor", icon: FileEdit },
];

const EXHIBITOR_ITEMS = [
  { key: "ex-dash", label: "Dashboard", to: "/exhibitor", end: true, icon: LayoutDashboard },
  { key: "company", label: "Company Profile", to: "/exhibitor/company-profile", icon: Briefcase },
  { key: "book-booths", label: "Book Booths", to: "/exhibitor/book-booths", icon: Grid },
  { key: "my-bookings", label: "My Bookings", to: "/exhibitor/my-bookings", icon: BookmarkCheck },
  { key: "ex-messages", label: "Exhibitor Messages", to: "/exhibitor/messages", icon: MessageSquare },
];

const USER_ITEMS = [
  { key: "home", label: "Home", to: "/", end: true, icon: Home },
  { key: "events", label: "Events", to: "/events", icon: Calendar },
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Adminsidebar() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useThemeMode();
  const [user, setUser] = useState(getStoredUser);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [activeItem, setActiveItem] = useState(null);

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth-change", syncUser);
    };
  }, []);

  const role = (user?.role || "guest").toLowerCase();

  const navItems =
    role === "admin"
      ? ADMIN_ITEMS
      : role === "exhibitor"
      ? EXHIBITOR_ITEMS
      : USER_ITEMS;

  const panelLabel =
    role === "admin"
      ? "Admin Panel"
      : role === "exhibitor"
      ? "Exhibitor Panel"
      : "User Menu";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    setUser(null);
    navigate("/login");
  };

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
      transform: isPressed ? "scale(0.97)" : isHovered ? "translateX(4px)" : "none",
      transition: "all 0.2s ease",
    };
  };

  const menuContent = (
    <>
      <div className="d-flex align-items-center gap-2 px-1 mb-2">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
          style={{
            width: "38px",
            height: "38px",
            background: isDark
              ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
              : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
            border: `1px solid ${borderCol}`,
            color: isDark ? "#a7f3d0" : "#0f766e",
          }}
        >
          <Sparkles size={19} />
        </div>
        <div>
          <h5 className="fw-bold mb-0" style={{ fontSize: "1.05rem", color: textMain }}>
            EventSphere
          </h5>
          <small style={{ fontSize: "0.75rem", color: textSub }}>{panelLabel}</small>
        </div>
      </div>

      <hr style={{ borderColor: borderCol, opacity: 1 }} />

      <ul className="nav flex-column mb-auto gap-2">
        {navItems.map((item) => {
          const IconComponent = item.icon;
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
                      style={{ color: isActive ? (isDark ? "#a7f3d0" : "#0f766e") : textSub }}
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

      <button
        type="button"
        onClick={toggleTheme}
        className="w-100 mb-2 btn d-flex align-items-center justify-content-between"
        style={{
          backgroundColor: isDark ? "#1e293b" : "#f8fafc",
          color: textMain,
          border: `1px solid ${borderCol}`,
          borderRadius: "10px",
          padding: "9px 14px",
          fontWeight: 600,
          fontSize: "0.88rem",
        }}
      >
        <span className="d-inline-flex align-items-center gap-2">
          {isDark ? <Sun size={16} color="#fed7aa" /> : <Moon size={16} color="#0f766e" />}
          <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
        </span>
      </button>

      {user ? (
        <button
          type="button"
          onClick={handleLogout}
          className="w-100 btn d-flex align-items-center justify-content-center gap-2"
          style={{
            backgroundColor: isDark ? "rgba(159, 18, 57, 0.28)" : "#ffe4e6",
            color: isDark ? "#fecdd3" : "#9f1239",
            border: `1px solid ${borderCol}`,
            borderRadius: "10px",
            padding: "9px 14px",
            fontWeight: 600,
          }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="w-100 btn d-flex align-items-center justify-content-center gap-2"
          style={{
            backgroundColor: isDark ? "#1e293b" : "#d1fae5",
            color: isDark ? "#a7f3d0" : "#0f766e",
            border: `1px solid ${borderCol}`,
            borderRadius: "10px",
            padding: "9px 14px",
            fontWeight: 600,
          }}
        >
          <LogIn size={16} />
          <span>Login</span>
        </button>
      )}
    </>
  );

  return (
    <>
      <div
        className="d-md-none p-3 d-flex justify-content-between align-items-center sticky-top border-bottom"
        style={{ backgroundColor: surfaceBg, color: textMain, borderColor: borderCol }}
      >
        <span className="fw-bold">EventSphere</span>
        <button
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileAdminsidebar"
          className="btn btn-sm d-inline-flex align-items-center gap-1"
          style={{ backgroundColor: surfaceBg, color: textMain, border: `1px solid ${borderCol}` }}
        >
          <Menu size={16} />
          <span>Menu</span>
        </button>
      </div>

      <div
        className="offcanvas offcanvas-start d-md-none"
        tabIndex="-1"
        id="mobileAdminsidebar"
        style={{ width: "240px", backgroundColor: surfaceBg, color: textMain }}
      >
        <div className="offcanvas-header border-bottom" style={{ borderColor: borderCol }}>
          <h6 className="offcanvas-title fw-bold mb-0">Navigation</h6>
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
        }}
      >
        {menuContent}
      </div>
    </>
  );
}