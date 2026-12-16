import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Store,
  Ticket,
  LogOut,
  Orbit,
} from "lucide-react";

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
];

export default function ExhibitorSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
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

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `exhibitor-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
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
