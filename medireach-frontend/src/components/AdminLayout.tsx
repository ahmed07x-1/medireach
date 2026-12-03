import React, { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/currentUser";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
}) => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser("Admin");
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "NGO Approvals",
      path: "/admin/ngo-approvals",
      icon: Building2,
    },
    {
      label: "User Management",
      path: "/admin/users",
      icon: Users,
    },
    {
      label: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
    },
    {
      label: "Profile",
      path: "/admin/profile",
      icon: User,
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
    <div className="admin-layout">

      {/* Mobile Header */}
      <header className="mobile-header">

        <div className="mobile-logo">

          <div className="logo-icon">
            <ShieldCheck size={20} />
          </div>

          <span>MediReach</span>

        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>

      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >

        {/* Logo */}
        <div className="sidebar-logo">

          <div className="logo-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <strong>MediReach</strong>
            <span>Medicine Redistribution</span>
          </div>

        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">

          <p className="nav-title">
            ADMIN MENU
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
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}

        </nav>

        {/* Bottom User Section */}
        <div className="sidebar-bottom">

          <div className="admin-user">

            <div className="user-avatar">
              {currentUser.initials}
            </div>

            <div className="user-info">
              <strong>{currentUser.name}</strong>
              <span>Admin</span>
            </div>

          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {children}
      </main>

      <style>{`

        .admin-layout {
          min-height: 100vh;
          background: #fcf9fa;
          color: #3f2931;
        }

        /* =========================
           SIDEBAR
        ========================= */

        .admin-sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 235px;
          background: white;
          border-right: 1px solid #eadfe2;
          display: flex;
          flex-direction: column;
          z-index: 100;
        }

        .sidebar-logo {
          height: 72px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 1px solid #f0e7e9;
        }

        .logo-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #a92d52;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .sidebar-logo strong {
          display: block;
          font-size: 15px;
          font-weight: 800;
        }

        .sidebar-logo span {
          display: block;
          color: #9a878e;
          font-size: 7px;
          margin-top: 2px;
        }

        /* =========================
           NAVIGATION
        ========================= */

        .sidebar-nav {
          padding: 22px 12px;
          flex: 1;
        }

        .nav-title {
          color: #b09fa5;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.08em;
          margin: 0 10px 9px;
        }

        .nav-item {
          width: 100%;
          border: none;
          background: transparent;
          color: #806d75;
          padding: 11px 12px;
          margin-bottom: 3px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 650;
          cursor: pointer;
          text-align: left;
          transition: 0.2s ease;
        }

        .nav-item:hover {
          background: #fff4f7;
          color: #a92d52;
        }

        .nav-item.active {
          background: #f9e9ee;
          color: #a92d52;
          font-weight: 750;
        }

        /* =========================
           USER SECTION
        ========================= */

        .sidebar-bottom {
          border-top: 1px solid #f0e7e9;
          padding: 15px 14px;
        }

        .admin-user {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 12px;
          padding: 0 4px;
        }

        .user-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: #fae9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 800;
        }

        .user-info {
          min-width: 0;
        }

        .user-info strong {
          display: block;
          font-size: 10px;
          margin-bottom: 2px;
        }

        .user-info span {
          display: block;
          color: #9a878e;
          font-size: 8px;
        }

        .logout-button {
          width: 100%;
          border: 1px solid #eadfe2;
          background: white;
          color: #806d75;
          border-radius: 8px;
          padding: 9px 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .logout-button:hover {
          background: #fbecee;
          color: #a92d52;
        }

        /* =========================
           MAIN
        ========================= */

        .admin-main {
          margin-left: 235px;
          min-height: 100vh;
        }

        .mobile-header {
          display: none;
        }

        .sidebar-overlay {
          display: none;
        }

        /* =========================
           MOBILE
        ========================= */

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
            padding: 0 15px;
            z-index: 110;
          }

          .mobile-logo {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 800;
          }

          .mobile-logo .logo-icon {
            width: 34px;
            height: 34px;
          }

          .mobile-menu-button {
            border: 1px solid #eadfe2;
            background: white;
            color: #a92d52;
            width: 36px;
            height: 36px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          }

          .admin-sidebar {
            transform: translateX(-100%);
            transition: transform 0.25s ease;
            width: 250px;
            z-index: 120;
          }

          .admin-sidebar.mobile-open {
            transform: translateX(0);
          }

          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(40, 20, 28, 0.3);
            z-index: 115;
          }

          .admin-main {
            margin-left: 0;
            padding-top: 62px;
          }

        }

      `}</style>

    </div>
  );
};

export default AdminLayout;