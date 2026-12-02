
import { Link } from "react-router-dom";
import "./Components.css";

function Footer() {
  return (
    <footer className="main-footer">

      <div className="footer-top-line"></div>

      <div className="footer-content">

        <div className="footer-brand">
          <Link to="/" className="brand-logo">
            EVENT<span>SPHERE</span>
            <small>WHERE CONNECTIONS HAPPEN</small>
          </Link>

          <p>
            Bringing industries, innovators and opportunities
            together through extraordinary exhibition experiences.
          </p>

          <Link to="/events" className="footer-explore">
            Discover exhibitions <span>↗</span>
          </Link>
        </div>

        <div className="footer-links">
          <h3>Discover</h3>
          <Link to="/">Home</Link>
          <Link to="/events">All Exhibitions</Link>
          <Link to="/about">About EventSphere</Link>
        </div>

        <div className="footer-links">
          <h3>Participate</h3>
          <Link to="/register">Become an Exhibitor</Link>
          <Link to="/register">Join an Event</Link>
          <Link to="/login">Your Account</Link>
        </div>

        <div className="footer-links">
          <h3>Information</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Help Center</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 EventSphere. All rights reserved.</p>
        <p>Discover. Connect. Experience.</p>
      </div>

    </footer>
  );
}

export default Footer;
