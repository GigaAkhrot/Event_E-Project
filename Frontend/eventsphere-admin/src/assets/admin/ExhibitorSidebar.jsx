import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Store,
  Ticket,
  MessageSquare,
  LogOut,
  Orbit,
} from "lucide-react";

const API_BASE = "http://localhost:5000";

const navItems = [
  {
    label: "Dashboard",
    to: "/exhibitor",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Company Profile",
    to: "/exhibitor/company-profile",
    icon: Building2,
  },
  {
    label: "Book Booths",
    to: "/exhibitor/book-booths",
    icon: Store,
  },
  {
    label: "My Bookings",
    to: "/exhibitor/my-bookings",
    icon: Ticket,
  },
  {
    label: "Exhibitor Messages",
    to: "/exhibitor/messages",
    icon: MessageSquare,
    showBadge: true,
  },
];

export default function ExhibitorSidebar() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchUnread = async () => {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token") || "";
      if (!token) {
        if (isMounted) setUnreadCount(0);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/messages/exhibitor-inbox`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;

        const data = await res.json().catch(() => ({}));
        const list = Array.isArray(data.threads)
          ? data.threads
          : Array.isArray(data.conversations)
          ? data.conversations
          : [];

        const total = list.reduce(
          (sum, item) => sum + Number(item.unreadCount || 0),
          0
        );

        if (isMounted) setUnreadCount(total);
      } catch {
        // Silent fail so sidebar never breaks
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 10000); // Har 10s baad check

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  };

  return (
    <aside className="exhibitor-sidebar">
      <div className="exhibitor-brand">
        <div className="exhibitor-brand-icon">
          <Orbit size={24} />
        </div>
        <div>
          <h4>EventSphere</h4>
          <span>EXHIBITOR PORTAL</span>
        </div>
      </div>

      <div className="exhibitor-nav-label">WORKSPACE</div>

      <nav className="exhibitor-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const hasUnread = item.showBadge && unreadCount > 0;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `exhibitor-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                }}
              >
                <Icon size={19} />
                {hasUnread && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-3px",
                      right: "-4px",
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      backgroundColor: "#ef4444",
                      border: "1.5px solid #0f1123",
                    }}
                  />
                )}
              </span>

              <span style={{ flex: 1 }}>{item.label}</span>

              {hasUnread && (
                <span
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "1px 6px",
                    borderRadius: "999px",
                    lineHeight: 1.4,
                  }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="exhibitor-sidebar-bottom">
        <button
          type="button"
          className="exhibitor-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}