import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "How MediReach Works", href: "#how-it-works" },
    { label: "Medicine Demand/Needs", href: "#medicine-needs" },
    { label: "Where Help Is Reaching", href: "#where-help-is-reaching" },
    { label: "Why Trust MediReach", href: "#why-trust-medireach" },
    { label: "Success/Impact Stories", href: "#impact" },
    { label: "For NGOs and Clinics", href: "#ngo-clinic" },
    { label: "FAQs", href: "#faqs" }
  ];


  return (
    <>
      <style>{`
        .mr-navbar {
          position: sticky;
          top: 0;
          z-index: 1000;

          width: 100%;

          background: rgba(255, 255, 255, 0.97);

          border-bottom: 1px solid #eadfe2;

          backdrop-filter: blur(12px);
        }

        .mr-navbar-container {
          max-width: 1280px;
          height: 72px;

          margin: 0 auto;
          padding: 0 40px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 30px;
        }

        /* ================= LOGO ================= */

        .mr-logo {
          display: flex;
          align-items: center;
          gap: 10px;

          color: #3f2931;

          text-decoration: none;

          font-size: 21px;
          font-weight: 700;

          letter-spacing: -0.6px;

          white-space: nowrap;
        }

        .mr-logo-mark {
          width: 34px;
          height: 34px;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 8px;

          background: #a92d52;
          color: #ffffff;

          font-size: 16px;
          font-weight: 700;
        }

        /* ================= NAV LINKS ================= */

        .mr-nav-links {
          display: flex;
          align-items: center;

          gap: 28px;
        }

        .mr-nav-links a {
          position: relative;

          color: #5f5559;

          text-decoration: none;

          font-size: 12px;
          font-weight: 500;

          padding: 27px 0 25px;

          transition:
            color 0.2s ease;
        }

        .mr-nav-links a::after {
          content: "";

          position: absolute;

          left: 0;
          right: 0;
          bottom: 17px;

          height: 2px;

          background: #a92d52;

          transform: scaleX(0);

          transform-origin: center;

          transition:
            transform 0.2s ease;
        }

        .mr-nav-links a:hover {
          color: #a92d52;
        }

        .mr-nav-links a:hover::after {
          transform: scaleX(1);
        }

        /* ================= RIGHT ACTIONS ================= */

        .mr-nav-actions {
          display: flex;
          align-items: center;

          gap: 18px;

          white-space: nowrap;
        }

        .mr-login,
        .mr-register {
          color: #63595d;

          text-decoration: none;

          font-size: 12px;
          font-weight: 500;

          transition:
            color 0.2s ease;
        }

        .mr-login:hover,
        .mr-register:hover {
          color: #a92d52;
        }

        /* ================= DONATE BUTTON ================= */

        .mr-donate-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;

          min-height: 40px;

          padding: 0 19px;

          border-radius: 7px;

          background: #a92d52;
          color: #ffffff;

          text-decoration: none;

          font-size: 11px;
          font-weight: 600;

          transition:
            background 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .mr-donate-button:hover {
          background: #8f2444;

          transform: translateY(-1px);

          box-shadow: 0 7px 18px rgba(169, 45, 82, 0.18);
        }

        /* ================= MOBILE BUTTON ================= */

        .mr-mobile-button {
          display: none;

          border: none;

          background: transparent;

          color: #3f2931;

          font-size: 25px;

          cursor: pointer;

          padding: 5px;
        }

        /* ================= MOBILE MENU ================= */

        .mr-mobile-menu {
          display: none;
        }

        @media (max-width: 1050px) {
          .mr-navbar-container {
            padding: 0 28px;
          }

          .mr-nav-links {
            gap: 18px;
          }

          .mr-nav-links a {
            font-size: 11px;
          }

          .mr-nav-actions {
            gap: 12px;
          }
        }

        @media (max-width: 850px) {
          .mr-nav-links,
          .mr-nav-actions {
            display: none;
          }

          .mr-mobile-button {
            display: block;
          }

          .mr-mobile-menu {
            display: flex;

            flex-direction: column;

            padding: 12px 28px 22px;

            background: #ffffff;

            border-top: 1px solid #f0e6e8;
          }

          .mr-mobile-menu > a {
            padding: 14px 0;

            color: #4f4549;

            text-decoration: none;

            font-size: 13px;
            font-weight: 500;

            border-bottom: 1px solid #f0e6e8;

            transition: color 0.2s ease;
          }

          .mr-mobile-menu > a:hover {
            color: #a92d52;
          }

          .mr-mobile-actions {
            display: flex;

            flex-direction: column;

            gap: 13px;

            margin-top: 18px;
          }

          .mr-mobile-actions a {
            color: #4f4549;

            text-decoration: none;

            font-size: 13px;
          }

          .mr-mobile-actions a:hover {
            color: #a92d52;
          }

          .mr-mobile-donate {
            padding: 12px 16px;

            text-align: center;

            border-radius: 7px;

            background: #a92d52;

            color: #ffffff !important;

            font-weight: 600;
          }

          .mr-mobile-donate:hover {
            background: #8f2444;
          }
        }

        @media (max-width: 480px) {
          .mr-navbar-container {
            height: 66px;

            padding: 0 20px;
          }

          .mr-logo {
            font-size: 19px;
          }

          .mr-logo-mark {
            width: 32px;
            height: 32px;
          }
        }
      `}</style>

      <header className="mr-navbar">
        <div className="mr-navbar-container">

          {/* LOGO */}

          <a href="#home" className="mr-logo">
            <span className="mr-logo-mark">
              M
            </span>

            <span>
              MediReach
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}

          <nav className="mr-nav-links">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* DESKTOP ACTIONS */}

          <div className="mr-nav-actions">

            <a
              href="/login"
              className="mr-login"
            >
              Login
            </a>

            {/* <a
              href="/register"
              className="mr-register"
            >
              Register
            </a> */}

            <a
              href="/login"
              className="mr-donate-button"
            >
              Donate Medicine
            </a>

          </div>

          {/* MOBILE MENU BUTTON */}

          <button
            className="mr-mobile-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

        </div>

        {/* MOBILE MENU */}

        {menuOpen && (
          <div className="mr-mobile-menu">

            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}

            <div className="mr-mobile-actions">

              <a href="/login">
                Login
              </a>

              <a href="/register">
                Register
              </a>

                <a
                  href="/login"
                  className="mr-mobile-donate"
                >
                  Donate Medicine
                </a>

            </div>

          </div>
        )}

      </header>
    </>
  );
}

export default Navbar;