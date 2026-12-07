import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FaGithub } from "react-icons/fa";
import { FaDice, FaWandMagicSparkles } from "react-icons/fa6";
import api from "../services/api";
import { errorToast, infoToast } from "../utils/toast";

const REPOSITORY_URL = "https://github.com/pitercoding/brincadeiras";

const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

function Header({ onGenerate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [surprising, setSurprising] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleGenerate = () => {
    closeMenu();
    onGenerate();
  };

  // Opens a random activity from the list
  const handleSurprise = async () => {
    closeMenu();
    setSurprising(true);
    try {
      const { data } = await api.get("/activities");
      if (data.length === 0) {
        infoToast("No activities yet. Add the first one!");
        return;
      }
      const pick = data[Math.floor(Math.random() * data.length)];
      navigate(`/activities/${pick.id}`);
    } catch (err) {
      console.error(err);
      errorToast("Could not pick a surprise");
    } finally {
      setSurprising(false);
    }
  };

  return (
    <header className={`header ${scrolled ? "scrolled" : ""}`}>
      <NavLink to="/" className="header-logo" onClick={closeMenu}>
        <img src="/gis-de-cera.png" alt="" className="logo-img" />
        Brincadeiras
      </NavLink>

      <button
        type="button"
        className="menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? "Close" : "Menu"}
      </button>

      <div id="site-menu" className={`header-menu ${menuOpen ? "open" : ""}`}>
        <nav className="header-nav" aria-label="Main">
          <NavLink to="/" end className={navClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/new" className={navClass} onClick={closeMenu}>
            Add Activity
          </NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-soft"
            onClick={handleSurprise}
            disabled={surprising}
          >
            <FaDice aria-hidden="true" /> Surprise me
          </button>
          <button type="button" className="btn btn-primary" onClick={handleGenerate}>
            <FaWandMagicSparkles aria-hidden="true" /> Generate with AI
          </button>
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-link"
            aria-label="Project on GitHub"
          >
            <FaGithub />
          </a>
        </div>
      </div>
    </header>
  );
}

export default Header;
