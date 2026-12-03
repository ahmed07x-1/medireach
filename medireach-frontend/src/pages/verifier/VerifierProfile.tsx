import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock3,
  LogOut,
  Edit3,
  Save,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import VerifierLayout from "../../components/VerifierLayout";
import { API_BASE_URL, getAuthHeaders, getTokenHeaders } from "../../config/api";

interface Profile {
  name: string;
  email: string;
  status: string;
  createdAt: string | null;
  totalReviewed: number;
  approved: number;
  rejected: number;
  averageMinutes: number | null;
}

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const formatMinutes = (minutes: number | null | undefined) => {
  if (minutes === null || minutes === undefined) return "-";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  if (minutes < 1440) return `${(minutes / 60).toFixed(1)} hours`;
  return `${(minutes / 1440).toFixed(1)} days`;
};

const VerifierProfile: React.FC = () => {
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);

  const [name, setName] = useState<string>(() => readStoredUser().name || "");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");

  const email = profile?.email ?? "";
  const savedName = profile?.name ?? readStoredUser().name ?? "";
  const status = profile
    ? profile.status === "ACTIVE"
      ? "Active"
      : profile.status
    : "-";
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "-";

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/verifier/profile`, {
          headers: getTokenHeaders() as HeadersInit,
        });

        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        setProfile(data);
        setName(data.name || "");
      } catch {
        setMessage("Unable to load your profile. Please login again.");
      }
    };

    loadProfile();
  }, []);

  const handleSave = async () => {
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/verifier/profile`, {
        method: "PUT",
        headers: getAuthHeaders() as HeadersInit,
        body: JSON.stringify({ name }),
      });

      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();
      // The sidebar reads the name from here
      localStorage.setItem(
        "user",
        JSON.stringify({ ...readStoredUser(), name: data.name })
      );
      setProfile(data);
      setName(data.name);
      setEditing(false);
      setMessage("Profile updated.");
    } catch {
      setMessage("Unable to save. Check the name and try again.");
    }
  };

  const toggleEditing = () => {
    setName(savedName);
    setMessage("");
    setEditing(!editing);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <VerifierLayout>
      <div className="profile-page">

        {/* Header */}
        <div className="profile-header">

          <button
            className="back-button"
            onClick={() => navigate("/verifier/dashboard")}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div>
            <h1>Verifier Profile</h1>

            <p>
              Manage your verifier account and view your
              verification activity.
            </p>
          </div>

        </div>

        {message && <p role="status">{message}</p>}

        <div className="profile-grid">

          {/* Profile Card */}
          <section className="profile-card main-profile">

            <div className="profile-top">

              <div className="profile-avatar">
                <User size={32} />
              </div>

              <div className="profile-heading">

                <h2>{savedName}</h2>

                <div className="role-row">
                  <span className="role-badge">
                    <ShieldCheck size={12} />
                    Verifier
                  </span>

                  <span className="active-badge">
                    <span className="active-dot"></span>
                    {status}
                  </span>
                </div>

              </div>

              <button
                className="edit-button"
                onClick={toggleEditing}
              >
                <Edit3 size={14} />
                {editing ? "Cancel" : "Edit Profile"}
              </button>

            </div>

            <div className="divider"></div>

            <div className="form-section">

              <div className="field">

                <label>Full Name</label>

                <div className="input-wrapper">

                  <User size={15} />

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

                  <Mail size={15} />

                  <input
                    value={email}
                    disabled
                  />

                </div>

              </div>

              <div className="field">

                <label>Account Role</label>

                <div className="readonly-field">

                  <ShieldCheck size={15} />

                  <span>VERIFIER</span>

                </div>

              </div>

            </div>

            {editing && (
              <button
                className="save-button"
                onClick={handleSave}
              >
                <Save size={15} />
                Save Changes
              </button>
            )}

          </section>

          {/* Account Information */}
          <section className="profile-card">

            <div className="section-title">

              <div className="title-icon">
                <ShieldCheck size={17} />
              </div>

              <div>
                <h2>Account Information</h2>
                <p>Your MediReach verifier account</p>
              </div>

            </div>

            <div className="info-list">

              <div className="info-row">
                <span>Account Status</span>

                <strong className="status-active">
                  {status}
                </strong>
              </div>

              <div className="info-row">
                <span>Role</span>
                <strong>Verifier</strong>
              </div>

              <div className="info-row">
                <span>Member Since</span>
                <strong>{memberSince}</strong>
              </div>

              <div className="info-row">
                <span>Access Level</span>
                <strong>Donation Verification</strong>
              </div>

            </div>

          </section>

          {/* Verification Statistics */}
          <section className="profile-card statistics-card">

            <div className="section-title">

              <div className="title-icon">
                <CheckCircle size={17} />
              </div>

              <div>
                <h2>Verification Statistics</h2>
                <p>Your contribution to safe redistribution</p>
              </div>

            </div>

            <div className="statistics-grid">

              <div className="stat-box">

                <div className="stat-icon total">
                  <ShieldCheck size={18} />
                </div>

                <strong>{profile?.totalReviewed ?? "-"}</strong>
                <span>Total Reviewed</span>

              </div>

              <div className="stat-box">

                <div className="stat-icon approved">
                  <CheckCircle size={18} />
                </div>

                <strong>{profile?.approved ?? "-"}</strong>
                <span>Approved</span>

              </div>

              <div className="stat-box">

                <div className="stat-icon rejected">
                  <XCircle size={18} />
                </div>

                <strong>{profile?.rejected ?? "-"}</strong>
                <span>Rejected</span>

              </div>

              <div className="stat-box">

                <div className="stat-icon time">
                  <Clock3 size={18} />
                </div>

                <strong>{formatMinutes(profile?.averageMinutes)}</strong>
                <span>Average Turnaround</span>

              </div>

            </div>

          </section>

          {/* Logout */}
          <section className="logout-card">

            <div>

              <h3>Sign out of MediReach</h3>

              <p>
                You will need to log in again to access
                your verifier account.
              </p>

            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              Log Out
            </button>

          </section>

        </div>

      </div>

      <style>{`

        .profile-page {
          max-width: 1050px;
          margin: 0 auto;
          padding: 30px;
          color: #3f2931;
        }

        .profile-header {
          margin-bottom: 23px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 0;
          margin-bottom: 17px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .profile-header h1 {
          margin: 0 0 5px;
          font-size: 29px;
          font-weight: 800;
        }

        .profile-header p {
          margin: 0;
          color: #806d75;
          font-size: 13px;
        }

        .profile-grid {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .profile-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 7px 22px rgba(80, 38, 53, 0.04);
        }

        .main-profile {
          padding: 22px;
        }

        .profile-top {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .profile-avatar {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          background: #fae9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .profile-heading {
          flex: 1;
        }

        .profile-heading h2 {
          margin: 0 0 7px;
          font-size: 19px;
        }

        .role-row {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .role-badge,
        .active-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          border-radius: 20px;
          padding: 5px 8px;
          font-size: 8px;
          font-weight: 750;
        }

        .role-badge {
          background: #f0ebfa;
          color: #6b5b9c;
        }

        .active-badge {
          background: #eaf7ef;
          color: #397653;
        }

        .active-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #397653;
        }

        .edit-button {
          border: 1px solid #e2d6da;
          background: white;
          color: #a92d52;
          border-radius: 8px;
          padding: 8px 11px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-button:hover {
          background: #fff7f9;
        }

        .divider {
          height: 1px;
          background: #f0e7e9;
          margin: 20px 0;
        }

        .form-section {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 15px;
        }

        .field label {
          display: block;
          color: #806d75;
          font-size: 9px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .input-wrapper,
        .readonly-field {
          height: 38px;
          border: 1px solid #e2d7db;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 0 10px;
          color: #9a878e;
          background: #fff;
        }

        .input-wrapper input {
          border: none;
          outline: none;
          width: 100%;
          font-family: inherit;
          font-size: 10px;
          color: #3f2931;
          background: transparent;
        }

        .input-wrapper input:disabled {
          color: #5f4c54;
        }

        .readonly-field {
          background: #faf7f8;
        }

        .readonly-field span {
          font-size: 10px;
          font-weight: 700;
          color: #66525b;
        }

        .save-button {
          margin-top: 17px;
          border: none;
          background: #a92d52;
          color: white;
          border-radius: 8px;
          padding: 9px 13px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 750;
          cursor: pointer;
        }

        .save-button:hover {
          background: #8f2444;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 17px 19px;
          border-bottom: 1px solid #f0e7e9;
        }

        .title-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .section-title h2 {
          margin: 0 0 3px;
          font-size: 14px;
        }

        .section-title p {
          margin: 0;
          color: #927d85;
          font-size: 9px;
        }

        .info-list {
          padding: 5px 19px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 13px 0;
          border-bottom: 1px solid #f2ebed;
        }

        .info-row:last-child {
          border-bottom: none;
        }

        .info-row span {
          color: #927d85;
          font-size: 9px;
        }

        .info-row strong {
          font-size: 10px;
          text-align: right;
        }

        .status-active {
          color: #397653;
        }

        .statistics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }

        .stat-box {
          padding: 19px 15px;
          text-align: center;
          border-right: 1px solid #f0e7e9;
        }

        .stat-box:last-child {
          border-right: none;
        }

        .stat-icon {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 9px;
        }

        .stat-icon.total {
          background: #f0ebfa;
          color: #6b5b9c;
        }

        .stat-icon.approved {
          background: #eaf7ef;
          color: #397653;
        }

        .stat-icon.rejected {
          background: #fbecee;
          color: #a92d52;
        }

        .stat-icon.time {
          background: #fff4dd;
          color: #9a7124;
        }

        .stat-box strong {
          display: block;
          font-size: 17px;
          margin-bottom: 3px;
        }

        .stat-box span {
          color: #927d85;
          font-size: 8px;
        }

        .logout-card {
          background: #fff9fa;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 17px 19px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .logout-card h3 {
          margin: 0 0 4px;
          font-size: 12px;
        }

        .logout-card p {
          margin: 0;
          color: #927d85;
          font-size: 9px;
        }

        .logout-button {
          border: 1px solid #e5cdd3;
          background: white;
          color: #a92d52;
          border-radius: 8px;
          padding: 9px 13px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .logout-button:hover {
          background: #fbecee;
        }

        @media (max-width: 800px) {

          .profile-page {
            padding: 22px 15px;
          }

          .form-section {
            grid-template-columns: 1fr;
          }

          .statistics-grid {
            grid-template-columns: 1fr 1fr;
          }

          .stat-box:nth-child(2) {
            border-right: none;
          }

          .stat-box:nth-child(1),
          .stat-box:nth-child(2) {
            border-bottom: 1px solid #f0e7e9;
          }

        }

        @media (max-width: 550px) {

          .profile-top {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .profile-heading {
            min-width: calc(100% - 80px);
          }

          .edit-button {
            margin-left: 78px;
          }

          .logout-card {
            align-items: flex-start;
            flex-direction: column;
          }

          .logout-button {
            width: 100%;
            justify-content: center;
          }

        }

      `}</style>
    </VerifierLayout>
  );
};

export default VerifierProfile;