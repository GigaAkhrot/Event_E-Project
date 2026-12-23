import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import AuthModal from "./AuthModal";
import "./Components.css";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    const updateUser = () => {
      try {
        setUser(JSON.parse(localStorage.getItem("user")));
      } catch {
        setUser(null);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("authChanged", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("authChanged", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuth(true);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMenuOpen(false);
    window.dispatchEvent(new Event("authChanged"));
  };

  return (
    <>
      <header className={`main-header ${scrolled ? "scrolled" : ""}`}>
        <div className="header-glow" aria-hidden="true"></div>

        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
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

        <nav className={`main-nav ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/events" onClick={() => setMenuOpen(false)}>
            Events
          </NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>
            About
          </NavLink>
          {/* <NavLink to="/contact" onClick={() => setMenuOpen(false)}>
            Contact
          </NavLink> */}

          {user ? (
            <button className="mobile-login" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button className="mobile-login" onClick={() => openAuth("login")}>
              Login
            </button>
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <div className="welcome-user">
                <span className="welcome-label">WELCOME</span>
                <span className="welcome-name">{user.name}</span>
              </div>

              <button className="logout-btn" onClick={handleLogout}>
                Logout <span>↗</span>
              </button>
            </>
          ) : (
            <>
              <button className="login-link" onClick={() => openAuth("login")}>
                Login
              </button>

              <button
                className="register-btn"
                onClick={() => openAuth("register")}
              >
                Join the Experience <span>↗</span>
              </button>
            </>
          )}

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
        <AuthModal onClose={() => setShowAuth(false)} initialMode={authMode} />
      )}
    </>
  );
}

export default Header;
