import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Bell,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "../utils/currentUser";
import { API_BASE_URL } from "../config/api";

interface DonorLayoutProps {
  children: React.ReactNode;
}

function DonorLayout({ children }: DonorLayoutProps) {
  const navigate = useNavigate();
  const currentUser = getCurrentUser("Donor");
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // =====================================================
  // NOTIFICATION COUNT
  // =====================================================

  const [notificationCount, setNotificationCount] = useState(0);

  // =====================================================
  // GET TOKEN
  // =====================================================

  const getToken = (): string | null => {
    return localStorage.getItem("token");
  };

  // =====================================================
  // FETCH UNREAD NOTIFICATION COUNT
  // =====================================================

  const fetchNotificationCount = async () => {
    try {
      const token = getToken();

      if (!token) {
        setNotificationCount(0);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/notifications/unread-count`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        setNotificationCount(0);
        return;
      }

      const data = await response.json();

      // Backend returns the unread count
      setNotificationCount(Number(data));

    } catch (error) {
      console.error(
        "Failed to fetch notification count:",
        error
      );

      setNotificationCount(0);
    }
  };

  // =====================================================
  // LOAD NOTIFICATION COUNT
  // =====================================================

  useEffect(() => {
    fetchNotificationCount();
  }, [location.pathname]);

  // =====================================================
  // MENU ITEMS
  // =====================================================

  const menuItems = [
    {
      label: "Dashboard",
      path: "/donor/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Donations",
      path: "/donor/donations",
      icon: Package,
    },
    {
      label: "Donate Medicine",
      path: "/donor/donate",
      icon: PlusCircle,
    },
    {
      label: "Notifications",
      path: "/donor/notifications",
      icon: Bell,
      notificationCount: notificationCount,
    },
    {
      label: "Profile",
      path: "/donor/profile",
      icon: User,
    },
  ];

  // =====================================================
  // NAVIGATION
  // =====================================================

  const handleNavigation = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="donor-layout">

      {/* =================================================
          MOBILE HEADER
      ================================================= */}

      <header className="mobile-header">

        <button
          className="mobile-menu-button"
          onClick={() =>
            setMobileMenuOpen(!mobileMenuOpen)
          }
        >
          {mobileMenuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>

        <div className="mobile-logo">

          <div className="logo-icon">
            +
          </div>

          <span>
            MediReach
          </span>

        </div>

      </header>

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside
        className={`donor-sidebar ${
          mobileMenuOpen
            ? "mobile-open"
            : ""
        }`}
      >

        {/* =================================================
            LOGO
        ================================================= */}

        <div className="sidebar-logo">

          <div className="logo-icon">
            +
          </div>

          <span>
            MediReach
          </span>

        </div>

        {/* =================================================
            NAVIGATION
        ================================================= */}

        <nav className="sidebar-nav">

          {menuItems.map((item) => {

            const Icon = item.icon;

            const isActive =
              location.pathname === item.path;

            return (
              <button  // navbar button for each menu item
                key={item.path}
                className={`nav-item ${
                  isActive
                    ? "active"
                    : ""
                }`}
                onClick={() => // navigate to the path of the menu item
                  handleNavigation(
                    item.path
                  )
                }
              >

                <Icon size={19} />

                <span>
                  {item.label}
                </span>

                {/* =========================================
                    DYNAMIC NOTIFICATION COUNT
                ========================================= */}

                {item.notificationCount !== undefined &&
                  item.notificationCount > 0 && (
                    <span className="notification-badge">
                      {item.notificationCount}
                    </span>
                  )}

              </button>
            );
          })}

        </nav>

        {/* =================================================
            BOTTOM USER SECTION
        ================================================= */}

        <div className="sidebar-bottom">

          <div className="user-card">

            <div className="user-avatar">
              {currentUser.initials}
            </div>

            <div className="user-info">

              <strong>{currentUser.name}</strong>

              <span>
                Donor
              </span>

            </div>

          </div>

          <button
            className="logout-button"
            onClick={() =>
              navigate("/")
            }
          >

            <LogOut size={18} />

            <span>
              Log Out
            </span>

          </button>

        </div>

      </aside>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="donor-main">
        {children}
      </main>

      <style>{`

        * {
          box-sizing: border-box;
        }

        .donor-layout {
          min-height: 100vh;
          display: flex;
          background: #fbf6f4;
          color: #35222b;
          font-family: Arial, sans-serif;
        }

        /* =========================
           SIDEBAR
        ========================= */

        .donor-sidebar {
          width: 245px;
          min-height: 100vh;
          background: #fffdfc;
          border-right: 1px solid #eadfe2;
          padding: 26px 16px;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 100;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 12px 30px;
          font-size: 22px;
          font-weight: 800;
          color: #3a202a;
        }

        .logo-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: #a51f48;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          font-weight: 400;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .nav-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 13px;
          border: none;
          background: transparent;
          padding: 13px 14px;
          border-radius: 12px;
          color: #806b74;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-align: left;
          transition: 0.2s ease;
        }

        .nav-item:hover {
          background: #faf0f2;
          color: #a51f48;
        }

        .nav-item.active {
          background: #f7e7eb;
          color: #9d2047;
          font-weight: 700;
        }

        /* =========================
           DYNAMIC NOTIFICATION BADGE
        ========================= */

        .notification-badge {
          margin-left: auto;
          min-width: 21px;
          height: 21px;
          padding: 0 6px;
          border-radius: 20px;
          background: #a51f48;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .sidebar-bottom {
          margin-top: auto;
          border-top: 1px solid #eee3e5;
          padding-top: 18px;
        }

        .user-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 8px 15px;
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #f1dce2;
          color: #9d2047;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .user-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .user-info strong {
          font-size: 13px;
          color: #3c252f;
        }

        .user-info span {
          font-size: 12px;
          color: #9b858d;
        }

        .logout-button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          border: none;
          background: transparent;
          color: #907b83;
          padding: 11px 12px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
        }

        .logout-button:hover {
          background: #faf0f2;
          color: #a51f48;
        }

        /* =========================
           MAIN
        ========================= */

        .donor-main {
          margin-left: 245px;
          width: calc(100% - 245px);
          min-height: 100vh;
          padding: 42px 48px;
        }

        /* =========================
           MOBILE
        ========================= */

        .mobile-header {
          display: none;
        }

        @media (max-width: 850px) {

          .mobile-header {
            height: 65px;
            background: #fffdfc;
            border-bottom: 1px solid #eadfe2;
            display: flex;
            align-items: center;
            padding: 0 18px;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 200;
          }

          .mobile-menu-button {
            border: none;
            background: transparent;
            color: #6f5a63;
            cursor: pointer;
            margin-right: 12px;
          }

          .mobile-logo {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 19px;
            font-weight: 800;
          }

          .mobile-logo .logo-icon {
            width: 32px;
            height: 32px;
            font-size: 23px;
          }

          .donor-sidebar {
            transform: translateX(-100%);
            transition: transform 0.25s ease;
            width: 245px;
            top: 65px;
          }

          .donor-sidebar.mobile-open {
            transform: translateX(0);
          }

          .donor-main {
            margin-left: 0;
            width: 100%;
            padding: 95px 20px 35px;
          }
        }

      `}</style>

    </div>
  );
}

export default DonorLayout;