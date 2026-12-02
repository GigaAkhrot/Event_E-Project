import { NavLink } from 'react-router-dom';

export default function Adminsidebar() {
  const menuContent = (
    <>
      {/* Logo */}
      <div className="text-center mb-3">
        <h4 className="mb-1">✨ EventSphere</h4>
        <small className="text-secondary">Admin Panel</small>
      </div>

      <hr />

      {/* Simple Menu */}
      <ul className="nav nav-pills flex-column mb-auto">
        <li className="nav-item mb-2">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `nav-link text-white ${isActive ? 'active' : ''}`
            }
          >
            🏠 Dashboard
          </NavLink>
        </li>
      </ul>

      <hr />

      {/* Footer / Logout */}
      <button className="btn btn-outline-light btn-sm w-100">
        🚪 Logout
      </button>
    </>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="d-md-none bg-dark text-white p-3 d-flex justify-content-between align-items-center sticky-top">
        <span className="fw-bold">✨ EventSphere</span>
        <button
          className="btn btn-outline-light btn-sm"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
        >
          ☰ Menu
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className="offcanvas offcanvas-start bg-dark text-white d-md-none"
        tabIndex="-1"
        id="mobileSidebar"
        style={{ width: '230px' }}
      >
        <div className="offcanvas-header border-bottom border-secondary">
          <h5 className="offcanvas-title">Menu</h5>
          <button
            type="button"
            className="btn-close btn-close-white"
            data-bs-dismiss="offcanvas"
          ></button>
        </div>
        <div className="offcanvas-body d-flex flex-column p-3">
          {menuContent}
        </div>
      </div>

      {/* Desktop Fixed Sidebar */}
      <div
        className="d-none d-md-flex flex-column flex-shrink-0 p-3 text-white bg-dark"
        style={{
          width: '230px',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
        }}
      >
        {menuContent}
      </div>
    </>
  );
}
