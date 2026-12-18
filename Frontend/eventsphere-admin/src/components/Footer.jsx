import { Link } from "react-router-dom";
import "./Components.css";

const footerBubbles = [
  { left: "5%", size: "120px", duration: "11s", delay: "-3s" },
  { left: "18%", size: "85px", duration: "13s", delay: "-8s" },
  { left: "32%", size: "140px", duration: "12s", delay: "-5s" },
  { left: "47%", size: "95px", duration: "15s", delay: "-11s" },
  { left: "62%", size: "130px", duration: "12s", delay: "-6s" },
  { left: "77%", size: "90px", duration: "14s", delay: "-9s" },
  { left: "91%", size: "115px", duration: "13s", delay: "-4s" },
];

function Footer() {
  return (
    <footer className="main-footer">
      {/* FOOTER EDGE LIGHT */}
      <div className="footer-top-line"></div>

      {/* FOOTER BUBBLES */}
      <div className="footer-bubbles" aria-hidden="true">
        {footerBubbles.map((bubble, index) => (
          <span
            key={index}
            style={{
              "--bubble-left": bubble.left,
              "--bubble-size": bubble.size,
              "--bubble-duration": bubble.duration,
              "--bubble-delay": bubble.delay,
            }}
          />
        ))}
      </div>

      <div className="footer-content">
        <div className="footer-brand">
          <Link to="/" className="brand-logo">
            <img
              src="/transparentBgLogo.png"
              alt="EventSphere Logo"
              className="brand-image"
            />

            <div className="brand-text">
              EVENT<span>SPHERE</span>
              <small>WHERE CONNECTIONS HAPPEN</small>
            </div>
          </Link>

          <p>
            Bringing industries, innovators and opportunities together through
            extraordinary exhibition experiences.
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
