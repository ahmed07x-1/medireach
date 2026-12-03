import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Edit3,
  Save,
  LogOut,
  ArrowLeft,
  Users,
  Package,
  Building2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { API_BASE_URL } from "../../config/api";
import { getCurrentUser } from "../../utils/currentUser";

const Profile: React.FC = () => {
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);

  const currentUser = getCurrentUser("Admin");

  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<{
    totalUsers: number;
    activeNgos: number;
    totalDonations: number;
  } | null>(null);

  const request = async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || "Request failed. Try logging in again."
      );
    }

    return result;
  };

  useEffect(() => {
    request("/api/admin/profile")
      .then((profile) => {
        setName(profile.name);
        setEmail(profile.email);
      })
      .catch((error) => setMessage(error.message));

    request("/api/admin/dashboard")
      .then(setStats)
      .catch((error) => setMessage(error.message));
  }, []);

  const handleSave = async () => {
    try {
      const profile = await request("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify({ name }),
      });

      // Keep the sidebar name in step with the database.
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({ ...user, name: profile.name })
      );

      setName(profile.name);
      setEditing(false);
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save profile."
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <AdminLayout>
      <div className="profile-page">

        {/* HEADER */}
        <div className="page-header">

          <div>
            <button
              className="back-button"
              onClick={() =>
                navigate("/admin/dashboard")
              }
            >
              <ArrowLeft size={14} />
              Dashboard
            </button>

            <p className="eyebrow">
              ADMIN ACCOUNT
            </p>

            <h1>Profile</h1>

            <p className="subtitle">
              Manage your MediReach administrator
              account information.
            </p>
          </div>

          <div className="header-status">
            <span className="status-dot" />
            Active
          </div>

        </div>

        {/* PROFILE HERO */}
        <div className="profile-hero">

          <div className="large-avatar">
            {currentUser.initials}
          </div>

          <div className="profile-identity">

            <h2>{name}</h2>

            <div className="role">
              <ShieldCheck size={13} />
              Administrator
            </div>

            <p>
              Managing MediReach platform operations,
              users and NGO approvals.
            </p>

          </div>

          <button
            className="edit-button"
            onClick={() => {
              if (editing) {
                handleSave();
              } else {
                setMessage("");
                setEditing(true);
              }
            }}
          >
            {editing ? (
              <>
                <Save size={14} />
                Save
              </>
            ) : (
              <>
                <Edit3 size={14} />
                Edit Profile
              </>
            )}
          </button>

        </div>

        {message && <p role="status" className="subtitle">{message}</p>}

        {/* ACCOUNT INFORMATION */}
        <div className="content-grid">

          <div className="card">

            <div className="card-header">
              <div>
                <p className="card-label">
                  PERSONAL INFORMATION
                </p>

                <h3>Account Details</h3>
              </div>

              <User size={18} />
            </div>

            <div className="form-grid">

              <div className="field">

                <label>Full Name</label>

                <div className="input-wrapper">
                  <User size={14} />

                  <input
                    value={name}
                    disabled={!editing}
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                  />
                </div>

              </div>

              <div className="field">

                <label>Email Address</label>

                <div className="input-wrapper">
                  <Mail size={14} />

                  <input
                    value={email}
                    disabled
                  />
                </div>

              </div>

            </div>

            {editing && (
              <button
                className="save-button"
                onClick={handleSave}
              >
                <Save size={14} />
                Save Changes
              </button>
            )}

          </div>

          {/* ACCOUNT INFO */}
          <div className="card">

            <div className="card-header">

              <div>
                <p className="card-label">
                  ACCOUNT INFORMATION
                </p>

                <h3>Access & Security</h3>
              </div>

              <ShieldCheck size={18} />

            </div>

            <div className="info-list">

              <div className="info-row">
                <span>Account Role</span>
                <strong>ADMIN</strong>
              </div>

              <div className="info-row">
                <span>Account Status</span>

                <strong className="active-text">
                  Active
                </strong>
              </div>

              <div className="info-row">
                <span>Authentication</span>
                <strong>JWT Protected</strong>
              </div>

            </div>

          </div>

        </div>

        {/* ADMIN IMPACT */}
        <div className="impact-section">

          <div className="section-heading">

            <div>
              <p className="card-label">
                PLATFORM OVERVIEW
              </p>

              <h3>Your Administration Impact</h3>
            </div>

          </div>

          <div className="impact-grid">

            <div className="impact-card">

              <div className="impact-icon">
                <Users size={18} />
              </div>

              <div>
                <strong>{stats ? stats.totalUsers : "-"}</strong>
                <span>Total Users</span>
              </div>

            </div>

            <div className="impact-card">

              <div className="impact-icon">
                <Building2 size={18} />
              </div>

              <div>
                <strong>{stats ? stats.activeNgos : "-"}</strong>
                <span>Active NGOs</span>
              </div>

            </div>

            <div className="impact-card">

              <div className="impact-icon">
                <Package size={18} />
              </div>

              <div>
                <strong>{stats ? stats.totalDonations : "-"}</strong>
                <span>Total Donations</span>
              </div>

            </div>

          </div>

        </div>

        {/* LOGOUT */}
        <div className="logout-section">

          <div>
            <h3>Sign out of MediReach</h3>

            <p>
              You will need to log in again to access
              the administrator dashboard.
            </p>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={14} />
            Log Out
          </button>

        </div>

      </div>

      <style>{`

        .profile-page {
          max-width: 1400px;
          margin: 0 auto;
          padding: 30px;
        }

        /* HEADER */

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 22px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 0;
          margin-bottom: 12px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .eyebrow {
          margin: 0 0 6px;
          color: #a92d52;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.12em;
        }

        .page-header h1 {
          margin: 0;
          color: #3f2931;
          font-size: 25px;
          font-weight: 800;
        }

        .subtitle {
          margin: 6px 0 0;
          color: #8f7b83;
          font-size: 11px;
        }

        .header-status {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #edf8f1;
          color: #39825b;
          border-radius: 20px;
          padding: 7px 10px;
          font-size: 8px;
          font-weight: 700;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #39825b;
        }

        /* PROFILE HERO */

        .profile-hero {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 14px;
        }

        .large-avatar {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 800;
          flex-shrink: 0;
        }

        .profile-identity {
          flex: 1;
        }

        .profile-identity h2 {
          margin: 0;
          color: #3f2931;
          font-size: 17px;
          font-weight: 800;
        }

        .role {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #a92d52;
          font-size: 8px;
          font-weight: 700;
          margin-top: 5px;
        }

        .profile-identity p {
          margin: 5px 0 0;
          color: #9b888f;
          font-size: 8px;
        }

        .edit-button,
        .save-button {
          border: none;
          background: #a92d52;
          color: white;
          border-radius: 8px;
          height: 34px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 8px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-button:hover,
        .save-button:hover {
          background: #8f2444;
        }

        /* CONTENT */

        .content-grid {
          display: grid;
          grid-template-columns: 1.35fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }

        .card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 18px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 18px;
        }

        .card-header svg {
          color: #a92d52;
        }

        .card-label {
          margin: 0 0 4px;
          color: #a92d52;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .card h3 {
          margin: 0;
          color: #3f2931;
          font-size: 13px;
          font-weight: 800;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .field label {
          display: block;
          color: #806d75;
          font-size: 8px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .input-wrapper {
          height: 35px;
          border: 1px solid #eadfe2;
          border-radius: 7px;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 0 9px;
          background: #fcfafb;
        }

        .input-wrapper svg {
          color: #a8959d;
          flex-shrink: 0;
        }

        .phone-icon {
          color: #a8959d;
          font-size: 11px;
          font-weight: 700;
        }

        .input-wrapper input {
          min-width: 0;
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #5e4b53;
          font-family: inherit;
          font-size: 8px;
        }

        .input-wrapper input:disabled {
          color: #806d75;
          cursor: default;
        }

        .save-button {
          margin-top: 15px;
        }

        /* ACCOUNT INFO */

        .info-list {
          display: flex;
          flex-direction: column;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #f3edef;
        }

        .info-row:first-child {
          padding-top: 0;
        }

        .info-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .info-row span {
          color: #9b888f;
          font-size: 8px;
        }

        .info-row strong {
          color: #5e4b53;
          font-size: 8px;
        }

        .active-text {
          color: #39825b !important;
        }

        /* IMPACT */

        .impact-section {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 18px;
          margin-bottom: 14px;
        }

        .section-heading {
          margin-bottom: 14px;
        }

        .impact-grid {
          display: grid;
          grid-template-columns:
            repeat(3, 1fr);
          gap: 10px;
        }

        .impact-card {
          background: #fff7f9;
          border: 1px solid #f1dce2;
          border-radius: 9px;
          padding: 13px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .impact-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: white;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .impact-card strong {
          display: block;
          color: #3f2931;
          font-size: 16px;
        }

        .impact-card span {
          display: block;
          color: #9b888f;
          font-size: 7px;
          margin-top: 2px;
        }

        /* LOGOUT */

        .logout-section {
          background: #fcf8f9;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 15px 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .logout-section h3 {
          margin: 0;
          color: #5e4b53;
          font-size: 10px;
        }

        .logout-section p {
          margin: 4px 0 0;
          color: #9b888f;
          font-size: 7px;
        }

        .logout-button {
          border: 1px solid #e3cbd2;
          background: white;
          color: #a92d52;
          border-radius: 7px;
          height: 32px;
          padding: 0 11px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 8px;
          font-weight: 700;
          cursor: pointer;
          flex-shrink: 0;
        }

        /* The sidebar's .logout-button style is full width. */
        .logout-section .logout-button {
          width: auto;
        }

        .logout-button:hover {
          background: #fff5f7;
        }

        /* RESPONSIVE */

        @media (max-width: 850px) {

          .content-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 650px) {

          .profile-page {
            padding: 20px 15px;
          }

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .profile-hero {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .profile-identity {
            min-width: 180px;
          }

          .edit-button {
            width: 100%;
            justify-content: center;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .impact-grid {
            grid-template-columns: 1fr;
          }

          .logout-section {
            flex-direction: column;
            align-items: flex-start;
          }

          .logout-button {
            width: 100%;
            justify-content: center;
          }

        }

      `}</style>
    </AdminLayout>
  );
};

export default Profile;