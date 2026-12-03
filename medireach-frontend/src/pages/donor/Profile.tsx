import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Heart,
  Pencil,
  Save,
  X,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DonorLayout from "../../components/DonorLayout";
import { API_BASE_URL, getAuthHeaders, getTokenHeaders } from "../../config/api";

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const Profile: React.FC = () => {
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);

  const [storedUser] = useState(readStoredUser);
  const [name, setName] = useState<string>(storedUser.name || "");
  const [savedName, setSavedName] = useState<string>(storedUser.name || "");
  const [email, setEmail] = useState<string>(storedUser.email || "");
  const [status, setStatus] = useState("");
  const [memberSince, setMemberSince] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/donor/profile`, {
          headers: getTokenHeaders() as HeadersInit,
        });

        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        setName(data.name || "");
        setSavedName(data.name || "");
        setEmail(data.email || "");
        setStatus(data.status || "");
        setMemberSince(
          data.createdAt
            ? new Date(data.createdAt).toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })
            : ""
        );
      } catch {
        setMessage("Unable to load your profile. Please login again.");
      }
    };

    loadProfile();
  }, []);

  const handleSave = async () => {
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/donor/profile`, {
        method: "PUT",
        headers: getAuthHeaders() as HeadersInit,
        body: JSON.stringify({ name }),
      });

      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();
      localStorage.setItem(
        "user",
        JSON.stringify({ ...readStoredUser(), name: data.name })
      );
      setName(data.name);
      setSavedName(data.name);
      setIsEditing(false);
      setMessage("Profile updated.");
    } catch {
      setMessage("Unable to save. Check the name and try again.");
    }
  };

  const handleCancel = () => {
    setName(savedName);
    setIsEditing(false);
  };

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <DonorLayout>
      <div className="profile-page">

        {/* Header */}
        <div className="profile-header">
          <div>
            <h1>My Profile</h1>
            <p>
              Manage your personal information and MediReach account.
            </p>
          </div>

          {!isEditing ? (
            <button
              className="edit-btn"
              onClick={() => setIsEditing(true)}
            >
              <Pencil size={17} />
              Edit Profile
            </button>
          ) : (
            <div className="edit-actions">
              <button
                className="cancel-btn"
                onClick={handleCancel}
              >
                <X size={17} />
                Cancel
              </button>

              <button
                className="save-btn"
                onClick={handleSave}
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>
          )}
        </div>

        {message && <p role="status">{message}</p>}

        {/* Profile Card */}
        <div className="profile-card">

          {/* Profile Top */}
          <div className="profile-top">
            <div className="avatar">
              {savedName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-main-info">
              <h2>{savedName}</h2>

              <div className="role-badge">
                <ShieldCheck size={15} />
                DONOR
              </div>

              <p>
                Thank you for helping medicines reach people who need them.
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="divider" />

          {/* Personal Information */}
          <div className="section-title">
            <User size={19} />
            <h3>Personal Information</h3>
          </div>

          <div className="profile-grid">

            <div className="field">
              <label>Full Name</label>

              {isEditing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              ) : (
                <div className="field-value">
                  <User size={17} />
                  {name}
                </div>
              )}
            </div>

            <div className="field">
              <label>Email Address</label>

              <div className="field-value disabled">
                <Mail size={17} />
                {email}
              </div>

              <small>
                Email cannot be changed from this page.
              </small>
            </div>

          </div>

          {/* Account Information */}
          <div className="divider" />

          <div className="section-title">
            <ShieldCheck size={19} />
            <h3>Account Information</h3>
          </div>

          <div className="account-grid">

            <div className="account-item">
              <span>Account Type</span>
              <strong>Donor</strong>
            </div>

            <div className="account-item">
              <span>Account Status</span>

              <strong className="active-status">
                <span className="status-dot" />
                {status || "-"}
              </strong>
            </div>

            <div className="account-item">
              <span>Member Since</span>
              <strong>{memberSince || "-"}</strong>
            </div>

          </div>

        </div>

        {/* Impact Card */}
        <div className="impact-card">
          <div className="impact-icon">
            <Heart size={24} />
          </div>

          <div>
            <h3>Your contribution matters</h3>
            <p>
              Every medicine you donate can help reduce wastage and support
              someone in need.
            </p>
          </div>
        </div>

        {/* Logout */}
        <div className="logout-section">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>

      </div>

      <style>{`

        .profile-page {
          max-width: 1050px;
          margin: 0 auto;
          padding: 30px 24px 50px;
          color: #3f2931;
        }

        .profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .profile-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 700;
        }

        .profile-header p {
          margin: 6px 0 0;
          color: #806c73;
          font-size: 14px;
        }

        .edit-btn,
        .save-btn,
        .cancel-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 10px;
          padding: 11px 16px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .edit-btn {
          background: #a92d52;
          color: white;
          border: 1px solid #a92d52;
        }

        .edit-btn:hover {
          background: #8f2444;
        }

        .edit-actions {
          display: flex;
          gap: 10px;
        }

        .cancel-btn {
          background: white;
          border: 1px solid #e4d4d9;
          color: #6f5c63;
        }

        .save-btn {
          background: #a92d52;
          color: white;
          border: 1px solid #a92d52;
        }

        .profile-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          padding: 28px;
          box-shadow: 0 7px 22px rgba(80, 40, 55, 0.05);
        }

        .profile-top {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .avatar {
          width: 82px;
          height: 82px;
          border-radius: 50%;
          background: #f3dce4;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 31px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .profile-main-info h2 {
          margin: 0 0 8px;
          font-size: 23px;
        }

        .profile-main-info p {
          margin: 8px 0 0;
          color: #806c73;
          font-size: 13px;
        }

        .role-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: 20px;
          background: #f8e9ee;
          color: #a92d52;
          font-size: 11px;
          font-weight: 700;
        }

        .divider {
          height: 1px;
          background: #eee3e6;
          margin: 28px 0;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 20px;
          color: #a92d52;
        }

        .section-title h3 {
          margin: 0;
          color: #3f2931;
          font-size: 17px;
        }

        .profile-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 22px;
        }

        .field label {
          display: block;
          margin-bottom: 8px;
          color: #6f5c63;
          font-size: 13px;
          font-weight: 600;
        }

        .field-value,
        .field input {
          width: 100%;
          box-sizing: border-box;
          min-height: 45px;
          border: 1px solid #e4d8dc;
          border-radius: 10px;
          padding: 11px 13px;
          background: #fff;
          color: #443139;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .field input {
          outline: none;
          font-family: inherit;
        }

        .field input:focus {
          border-color: #a92d52;
          box-shadow: 0 0 0 3px rgba(169, 45, 82, 0.08);
        }

        .field-value.disabled {
          background: #faf7f8;
          color: #806c73;
        }

        .field small {
          display: block;
          margin-top: 6px;
          color: #9a858c;
          font-size: 11px;
        }

        .account-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
        }

        .account-item {
          background: #faf7f8;
          border-radius: 12px;
          padding: 16px;
        }

        .account-item span {
          display: block;
          color: #806c73;
          font-size: 12px;
          margin-bottom: 6px;
        }

        .account-item strong {
          font-size: 14px;
          color: #443139;
        }

        .active-status {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #29966a;
        }

        .impact-card {
          margin-top: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 20px;
          background: #fff7f9;
          border: 1px solid #f0dce2;
          border-radius: 15px;
        }

        .impact-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          background: #f3dce4;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .impact-card h3 {
          margin: 0 0 5px;
          font-size: 15px;
        }

        .impact-card p {
          margin: 0;
          color: #806c73;
          font-size: 13px;
          line-height: 1.5;
        }

        .logout-section {
          margin-top: 25px;
          display: flex;
          justify-content: flex-end;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: 1px solid #e2d3d8;
          border-radius: 10px;
          background: white;
          color: #a92d52;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .logout-btn:hover {
          background: #fff4f7;
        }

        @media (max-width: 700px) {

          .profile-page {
            padding: 22px 16px 40px;
          }

          .profile-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-header h1 {
            font-size: 25px;
          }

          .edit-btn {
            width: 100%;
            justify-content: center;
          }

          .edit-actions {
            width: 100%;
          }

          .edit-actions button {
            flex: 1;
            justify-content: center;
          }

          .profile-card {
            padding: 20px;
          }

          .profile-top {
            align-items: flex-start;
          }

          .avatar {
            width: 65px;
            height: 65px;
            font-size: 25px;
          }

          .profile-main-info h2 {
            font-size: 19px;
          }

          .profile-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .account-grid {
            grid-template-columns: 1fr;
          }

          .impact-card {
            align-items: flex-start;
          }

          .logout-section {
            justify-content: stretch;
          }

          .logout-btn {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 450px) {

          .profile-top {
            flex-direction: column;
          }

          .profile-main-info {
            text-align: center;
          }

          .role-badge {
            justify-content: center;
          }

          .profile-main-info p {
            line-height: 1.5;
          }

        }

      `}</style>
    </DonorLayout>
  );
};

export default Profile;