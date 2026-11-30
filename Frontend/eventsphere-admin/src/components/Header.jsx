import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import "./components.css";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={"main-header" + (scrolled ? " scrolled" : "")}>
      <Link to="/" className="brand-logo" onClick={closeMenu}>
        EVENT<span>SPHERE</span>
        <small>WHERE CONNECTIONS HAPPEN</small>
      </Link>

      <nav className={"main-nav" + (menuOpen ? " open" : "")}>
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <NavLink to="/events" onClick={closeMenu}>Events</NavLink>
        <NavLink to="/about" onClick={closeMenu}>About</NavLink>
        <NavLink to="/login" className="nav-login" onClick={closeMenu}>Login</NavLink>
      </nav>

      <div className="header-actions">
        <Link to="/login" className="login-link">Login</Link>

        <Link to="/register" className="register-btn">
          Get Started <span>↗</span>
        </Link>

        <button
          className={"menu-btn" + (menuOpen ? " open" : "")}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}

export default Header;