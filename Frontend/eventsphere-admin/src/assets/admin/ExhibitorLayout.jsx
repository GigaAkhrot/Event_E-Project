import { Outlet, useLocation } from "react-router-dom";
import { Bell, UserRound } from "lucide-react";
import ExhibitorSidebar from "./ExhibitorSidebar";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./exhibitor.css";

const pageTitles = {
  "/exhibitor": "Dashboard",
  "/exhibitor/company-profile": "Company Profile",
  "/exhibitor/book-booths": "Book Booths",
  "/exhibitor/my-bookings": "My Bookings",
  "/exhibitor/messages": "Exhibitor Messages",
};

export default function ExhibitorLayout() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || "Exhibitor Portal";

  return (
    <div className="exhibitor-layout">
      <ExhibitorSidebar />

      <div className="exhibitor-main">
        <header className="exhibitor-header">
          <div>
            <h5>{pageTitle}</h5>
            <span>Welcome to your EventSphere workspace</span>
          </div>

          <div className="exhibitor-header-actions">
            <button type="button" className="exhibitor-icon-btn">
              <Bell size={19} />
            </button>

            <div className="exhibitor-user">
              <UserRound size={20} />
              <span>Exhibitor</span>
            </div>
          </div>
        </header>

        <main className="exhibitor-content">
          <Outlet />
        </main>

        <footer className="exhibitor-footer">
          © {new Date().getFullYear()} EventSphere. All rights reserved.
        </footer>
      </div>
    </div>
  );
}