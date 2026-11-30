import { Link } from "react-router-dom";
import "./Components.css";

function Footer() {
  return (
    <footer className="main-footer">
      <div className="footer-content">

        <div className="footer-brand">
          <Link to="/" className="brand-logo">
            EVENT<span>SPHERE</span>
            <small>WHERE CONNECTIONS HAPPEN</small>
          </Link>

          <p>
            Bringing industries, innovators, and people together
            through extraordinary exhibition experiences.
          </p>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/events">Events</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-links">
          <h3>Get Involved</h3>
          <Link to="/register">Become an Exhibitor</Link>
          <Link to="/register">Join an Event</Link>
          <Link to="/login">Sign In</Link>
        </div>

        <div className="footer-links">
          <h3>Support</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Help Center</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 EventSphere. All rights reserved.</p>
        <p>Connecting Ideas. Creating Opportunities.</p>
      </div>
    </footer>
  );
}

export default Footer;
