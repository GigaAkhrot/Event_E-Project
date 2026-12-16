
import {
  Building2,
  Store,
  Ticket,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <div className="exhibitor-dashboard">
      <div className="exhibitor-welcome">
        <div>
          <span className="exhibitor-eyebrow">EXHIBITOR WORKSPACE</span>
          <h2>Welcome to EventSphere!</h2>
          <p>
            Manage your company profile, discover exhibitions and reserve
            your booth space.
          </p>
        </div>
        <div className="exhibitor-welcome-icon">
          <Store size={42} />
        </div>
      </div>

      <div className="row g-4 mt-2">
        <div className="col-md-6 col-xl-4">
          <Link
            to="/exhibitor/company-profile"
            className="exhibitor-dashboard-card"
          >
            <div className="exhibitor-card-icon purple">
              <Building2 size={24} />
            </div>
            <h5>Company Profile</h5>
            <p>Manage your company information and contact details.</p>
            <span>Manage Profile <ArrowRight size={16} /></span>
          </Link>
        </div>

        <div className="col-md-6 col-xl-4">
          <Link
            to="/exhibitor/book-booths"
            className="exhibitor-dashboard-card"
          >
            <div className="exhibitor-card-icon gold">
              <Store size={24} />
            </div>
            <h5>Book Booths</h5>
            <p>Explore available exhibition booths and choose your space.</p>
            <span>Explore Booths <ArrowRight size={16} /></span>
          </Link>
        </div>

        <div className="col-md-6 col-xl-4">
          <Link
            to="/exhibitor/my-bookings"
            className="exhibitor-dashboard-card"
          >
            <div className="exhibitor-card-icon purple">
              <Ticket size={24} />
            </div>
            <h5>My Bookings</h5>
            <p>View and track your exhibition booth reservations.</p>
            <span>View Bookings <ArrowRight size={16} /></span>
          </Link>
        </div>
      </div>

      <div className="exhibitor-dashboard-note mt-4">
        <CalendarDays size={22} />
        <div>
          <h6>Your next step</h6>
          <p>
            Complete your company profile before booking an exhibition booth.
          </p>
        </div>
      </div>
    </div>
  );
}
