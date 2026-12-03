import React from "react";
import {
  LayoutDashboard,
  PackageCheck,
  ClipboardList,
  Search,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/currentUser";
import { useState } from "react";

interface NgoLayoutProps {
  children: React.ReactNode;
}

const NgoLayout: React.FC<NgoLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser("NGO / Clinic");
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/ngo/dashboard",
    },
    {
      label: "Matched Donations",
      icon: PackageCheck,
      path: "/ngo/matched-donations",
    },
    {
      label: "My Requirements",
      icon: ClipboardList,
      path: "/ngo/requirements",
    },
    {
      label: "Search Donations",
      icon: Search,
      path: "/ngo/search",
    },
    {
      label: "Profile",
      icon: User,
      path: "/ngo/profile",
    },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="ngo-layout">

      {/* Mobile Header */}
      <div className="mobile-header">

        <div className="mobile-brand">
          <div className="brand-icon">M</div>
          <span>MediReach</span>
        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

      </div>

      {/* Sidebar */}
      <aside
        className={`ngo-sidebar ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >

        {/* Logo */}
        <div className="ngo-brand">

          <div className="brand-icon">
            M
          </div>

          <div>
            <h2>MediReach</h2>
            <span>Medicine Redistribution</span>
          </div>

        </div>

        {/* Navigation */}
        <nav className="ngo-navigation">

          <p className="navigation-title">
            MENU
          </p>

          {menuItems.map((item) => {

            const Icon = item.icon;

            const isActive =
              location.pathname === item.path;

            return (
              <button
                key={item.path}
                className={`nav-item ${
                  isActive ? "active" : ""
                }`}
                onClick={() =>
                  handleNavigation(item.path)
                }
              >

                <Icon size={19} />

                <span>{item.label}</span>

              </button>
            );
          })}

        </nav>

        {/* Bottom Profile */}
        <div className="sidebar-bottom">

          <div className="ngo-user">

            <div className="user-avatar">
              {currentUser.initials}
            </div>

            <div className="user-info">
              <strong>{currentUser.name}</strong>
              <span>NGO / Clinic</span>
            </div>

          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>

        </div>

      </aside>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="ngo-main">
        {children}
      </main>

      <style>{`

        * {
          box-sizing: border-box;
        }

        .ngo-layout {
          min-height: 100vh;
          background: #fbf8f9;
          color: #3f2931;
        }

        /* Sidebar */

        .ngo-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: 255px;
          height: 100vh;
          background: #ffffff;
          border-right: 1px solid #eadfe2;
          display: flex;
          flex-direction: column;
          padding: 24px 15px;
          z-index: 1000;
        }

        .ngo-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 9px 28px;
          border-bottom: 1px solid #f0e6e9;
        }

        .brand-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: #a92d52;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: 800;
        }

        .ngo-brand h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
        }

        .ngo-brand span {
          display: block;
          margin-top: 2px;
          color: #947f87;
          font-size: 9px;
        }

        /* Navigation */

        .ngo-navigation {
          padding-top: 25px;
          flex: 1;
        }

        .navigation-title {
          margin: 0 10px 10px;
          color: #aa969d;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .nav-item {
          width: 100%;
          border: none;
          background: transparent;
          color: #68545d;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 12px;
          border-radius: 9px;
          margin-bottom: 4px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: 0.2s ease;
        }

        .nav-item:hover {
          background: #faf0f3;
          color: #a92d52;
        }

        .nav-item.active {
          background: #fae9ee;
          color: #a92d52;
          font-weight: 750;
        }

        /* Bottom */

        .sidebar-bottom {
          border-top: 1px solid #f0e6e9;
          padding-top: 18px;
        }

        .ngo-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 8px 15px;
        }

        .user-avatar {
          width: 37px;
          height: 37px;
          border-radius: 50%;
          background: #fae9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          flex-shrink: 0;
        }

        .user-info {
          min-width: 0;
        }

        .user-info strong {
          display: block;
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-info span {
          display: block;
          margin-top: 3px;
          color: #927d85;
          font-size: 10px;
        }

        .logout-button {
          width: 100%;
          border: none;
          background: transparent;
          color: #8a747d;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 12px;
          cursor: pointer;
        }

        .logout-button:hover {
          background: #faf0f3;
          color: #a92d52;
        }

        /* Main */

        .ngo-main {
          margin-left: 255px;
          min-height: 100vh;
        }

        /* Mobile */

        .mobile-header {
          display: none;
        }

        .sidebar-overlay {
          display: none;
        }

        @media (max-width: 800px) {

          .mobile-header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 62px;
            background: white;
            border-bottom: 1px solid #eadfe2;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 17px;
            z-index: 1100;
          }

          .mobile-brand {
            display: flex;
            align-items: center;
            gap: 9px;
            font-size: 16px;
            font-weight: 800;
          }

          .mobile-brand .brand-icon {
            width: 34px;
            height: 34px;
            font-size: 17px;
          }

          .mobile-menu-button {
            width: 38px;
            height: 38px;
            border: none;
            background: #fae9ee;
            color: #a92d52;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          }

          .ngo-sidebar {
            transform: translateX(-100%);
            transition: transform 0.25s ease;
            width: 255px;
            padding-top: 78px;
          }

          .ngo-sidebar.mobile-open {
            transform: translateX(0);
          }

          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(35, 20, 27, 0.35);
            z-index: 900;
          }

          .ngo-main {
            margin-left: 0;
            padding-top: 62px;
          }

        }

      `}</style>

    </div>
  );
};

export default NgoLayout;