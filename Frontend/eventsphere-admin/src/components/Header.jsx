
import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import AuthModal from "./AuthModal";
import "./Components.css";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuth(true);
    setMenuOpen(false);
  };

  return (
    <>
      <header className={`main-header ${scrolled ? "scrolled" : ""}`}>
        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          EVENT<span>SPHERE</span>
          <small>WHERE CONNECTIONS HAPPEN</small>
        </Link>

        <nav className={`main-nav ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/events" onClick={() => setMenuOpen(false)}>Events</NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>

          <button
            className="mobile-login"
            onClick={() => openAuth("login")}
          >
            Login
          </button>
        </nav>

        <div className="header-actions">
          <button
            className="login-link"
            onClick={() => openAuth("login")}
          >
            Login
          </button>

          <button
            className="register-btn"
            onClick={() => openAuth("register")}
          >
            Join the Experience <span>↗</span>
          </button>

          <button
            className={`menu-btn ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          initialMode={authMode}
        />
      )}
    </>
  );
}

export default Header;
