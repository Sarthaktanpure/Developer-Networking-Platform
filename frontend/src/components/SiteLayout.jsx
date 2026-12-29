import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

export default function SiteLayout({ user, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const logout = async () => {
    await fetch(`${API_URL}/logout`, { method: "POST", credentials: "include" });
    window.location.href = "/";
  };
  const links = [
    ["Discover", "/feed"],
    ["Connections", "/connections"],
    ["Requests", "/requests"],
  ];

  return (
    <>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="brand" href="/" aria-label="Developer Network home">
            <span className="brand-mark">D</span> Developer Network
          </a>
          <button
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                {label}
              </a>
            ))}
            {user ? (
              <div className="profile-menu">
                <button className="profile-menu-button" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}>
                  <span>{user.firstName?.[0] || "D"}</span>{user.firstName}
                </button>
                {profileOpen && <div className="profile-menu-list"><a href="/profile">Your profile</a><button onClick={logout}>Log out</button></div>}
              </div>
            ) : (
              <>
                <a href="/login" onClick={() => setMenuOpen(false)}>
                  Log in
                </a>
                <a
                  className="nav-signup"
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                >
                  Create account
                </a>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="page-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <a className="brand footer-brand" href="/">
            <span className="brand-mark">D</span> Developer Network
          </a>
          <div className="footer-links">
            <a href="/feed">Discover</a>
            <a href="/connections">Connections</a>
            <a href="/login">Log in</a>
            <a
              href="https://github.com/Sarthaktanpure/Developer-Networking-Platform"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
          <small>Copyright {new Date().getFullYear()} Developer Network</small>
        </div>
      </footer>
    </>
  );
}


