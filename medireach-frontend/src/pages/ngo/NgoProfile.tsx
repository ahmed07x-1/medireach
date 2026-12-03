import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  FileText,
  ShieldCheck,
  Edit3,
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import NgoLayout from "../../components/NgoLayout";
import { API_BASE_URL as GATEWAY_URL } from "../../config/api";

interface NgoProfileData {
  userId: number;
  name: string;
  email: string;
  phone: string;
  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  location: string;
  verificationDocument: string;
  role: string;
  status: string;
}

interface NgoProfileUpdate {
  name: string;
  phone: string;
  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  location: string;
}

const API_BASE_URL = `${GATEWAY_URL}/api/ngo`;

const NgoProfile: React.FC = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<NgoProfileData | null>(null);

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState<NgoProfileUpdate>({
    name: "",
    phone: "",
    organizationName: "",
    registrationNumber: "",
    organizationType: "",
    location: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const getHeaders = (): HeadersInit => {
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // =========================================================
  // LOAD PROFILE
  // =========================================================

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load NGO profile"
        );
      }

      setProfile(result);

      setForm({
        name: result.name || "",
        phone: result.phone || "",
        organizationName: result.organizationName || "",
        registrationNumber: result.registrationNumber || "",
        organizationType: result.organizationType || "",
        location: result.location || "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update profile"
        );
      }

      setProfile(result);

      setForm({
        name: result.name || "",
        phone: result.phone || "",
        organizationName: result.organizationName || "",
        registrationNumber: result.registrationNumber || "",
        organizationType: result.organizationType || "",
        location: result.location || "",
      });

      setEditing(false);
      setSuccess("Profile updated successfully.");

      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CANCEL EDITING
  // =========================================================

  const handleCancel = () => {
    if (!profile) {
      return;
    }

    setForm({
      name: profile.name || "",
      phone: profile.phone || "",
      organizationName: profile.organizationName || "",
      registrationNumber: profile.registrationNumber || "",
      organizationType: profile.organizationType || "",
      location: profile.location || "",
    });

    setEditing(false);
    setError("");
  };

  // =========================================================
  // AVATAR INITIALS
  // =========================================================

  const getInitials = (value: string) => {
    if (!value) {
      return "NG";
    }

    const words = value
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }

    return (
      words[0][0] + words[words.length - 1][0]
    ).toUpperCase();
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <NgoLayout>
        <div className="profile-loading">
          <Loader2 className="spinner" size={25} />
          <p>Loading profile...</p>
        </div>

        <style>{`

          .profile-loading {
            min-height: 70vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #8f7b83;
            font-size: 12px;
          }

          .spinner {
            animation: spin 1s linear infinite;
            color: #a92d52;
            margin-bottom: 8px;
          }

          @keyframes spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }

        `}</style>
      </NgoLayout>
    );
  }

  // =========================================================
  // ERROR WITHOUT PROFILE
  // =========================================================

  if (!profile) {
    return (
      <NgoLayout>
        <div className="profile-error-page">
          <AlertCircle size={30} />

          <h2>Unable to load profile</h2>

          <p>
            {error || "Your NGO profile could not be loaded."}
          </p>

          <button
            onClick={loadProfile}
            className="retry-button"
          >
            Try Again
          </button>
        </div>

        <style>{`

          .profile-error-page {
            min-height: 70vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 30px;
            color: #8f7b83;
          }

          .profile-error-page svg {
            color: #a92d52;
          }

          .profile-error-page h2 {
            margin: 12px 0 5px;
            color: #3f2931;
            font-size: 18px;
          }

          .profile-error-page p {
            max-width: 450px;
            font-size: 11px;
            margin: 0 0 15px;
          }

          .retry-button {
            border: none;
            background: #a92d52;
            color: white;
            padding: 9px 15px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 11px;
            font-weight: 700;
          }

        `}</style>
      </NgoLayout>
    );
  }

  return (
    <NgoLayout>
      <div className="profile-page">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="page-header">

          <div>

            <button
              className="back-button"
              onClick={() =>
                navigate("/ngo/dashboard")
              }
            >
              <ArrowLeft size={14} />
              Dashboard
            </button>

            <p className="eyebrow">
              ORGANIZATION ACCOUNT
            </p>

            <h1>Profile</h1>

            <p className="subtitle">
              View and manage your organization information.
            </p>

          </div>

          <div className="header-status">
            <span className="status-dot" />

            {profile.status || "ACTIVE"}
          </div>

        </div>

        {/* =====================================================
            ERROR / SUCCESS
        ===================================================== */}

        {error && (
          <div className="message error-message">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {success && (
          <div className="message success-message">
            <ShieldCheck size={15} />
            {success}
          </div>
        )}

        {/* =====================================================
            PROFILE HERO
        ===================================================== */}

        <div className="profile-hero">

          <div className="large-avatar">
            {getInitials(
              profile.organizationName ||
              profile.name
            )}
          </div>

          <div className="profile-identity">

            <h2>
              {profile.organizationName ||
                profile.name}
            </h2>

            <div className="role">
              <Building2 size={13} />

              {profile.organizationType ||
                "NGO / Clinic"}
            </div>

            <p>
              {profile.location ||
                "Organization location not provided"}
            </p>

          </div>

          {!editing && (
            <button
              className="edit-button"
              onClick={() => setEditing(true)}
            >
              <Edit3 size={14} />
              Edit Profile
            </button>
          )}

          {editing && (
            <div className="edit-actions">

              <button
                className="cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="save-button"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2
                      size={14}
                      className="small-spinner"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Save Changes
                  </>
                )}
              </button>

            </div>
          )}

        </div>

        {/* =====================================================
            ORGANIZATION INFORMATION
        ===================================================== */}

        <div className="content-grid">

          <div className="card">

            <div className="card-header">

              <div>

                <p className="card-label">
                  ORGANIZATION INFORMATION
                </p>

                <h3>Organization Details</h3>

              </div>

              <Building2 size={18} />

            </div>

            <div className="form-grid">

              {/* Organization Name */}

              <div className="field">

                <label>
                  Organization Name
                </label>

                <div className="input-wrapper">

                  <Building2 size={14} />

                  <input
                    name="organizationName"
                    value={form.organizationName}
                    disabled={!editing}
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* Organization Type */}

              <div className="field">

                <label>
                  Organization Type
                </label>

                <div className="input-wrapper">

                  <Building2 size={14} />

                  <select
                    name="organizationType"
                    value={form.organizationType}
                    disabled={!editing}
                    onChange={handleChange}
                  >
                    <option value="">
                      Select type
                    </option>

                    <option value="NGO">
                      NGO
                    </option>

                    <option value="CLINIC">
                      Clinic
                    </option>
                  </select>

                </div>

              </div>

              {/* Registration Number */}

              <div className="field">

                <label>
                  Registration / License Number
                </label>

                <div className="input-wrapper">

                  <FileText size={14} />

                  <input
                    name="registrationNumber"
                    value={form.registrationNumber}
                    disabled={!editing}
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* Location */}

              <div className="field">

                <label>
                  Location
                </label>

                <div className="input-wrapper">

                  <MapPin size={14} />

                  <input
                    name="location"
                    value={form.location}
                    disabled={!editing}
                    onChange={handleChange}
                  />

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              CONTACT INFORMATION
          ================================================= */}

          <div className="card">

            <div className="card-header">

              <div>

                <p className="card-label">
                  CONTACT INFORMATION
                </p>

                <h3>Account Contact</h3>

              </div>

              <User size={18} />

            </div>

            <div className="form-grid">

              {/* Contact Person */}

              <div className="field">

                <label>
                  Contact Person
                </label>

                <div className="input-wrapper">

                  <User size={14} />

                  <input
                    name="name"
                    value={form.name}
                    disabled={!editing}
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* Email */}

              <div className="field">

                <label>
                  Email Address
                </label>

                <div className="input-wrapper">

                  <Mail size={14} />

                  <input
                    value={profile.email}
                    disabled
                  />

                </div>

                <small className="field-note">
                  Email is linked to your login account.
                </small>

              </div>

              {/* Phone */}

              <div className="field">

                <label>
                  Phone Number
                </label>

                <div className="input-wrapper">

                  <Phone size={14} />

                  <input
                    name="phone"
                    value={form.phone}
                    disabled={!editing}
                    onChange={handleChange}
                  />

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            ACCOUNT INFORMATION
        ===================================================== */}

        <div className="card account-card">

          <div className="card-header">

            <div>

              <p className="card-label">
                ACCOUNT INFORMATION
              </p>

              <h3>Access & Verification</h3>

            </div>

            <ShieldCheck size={18} />

          </div>

          <div className="info-list">

            <div className="info-row">
              <span>Account Role</span>

              <strong>
                {profile.role || "NGO_CLINIC"}
              </strong>
            </div>

            <div className="info-row">
              <span>Account Status</span>

              <strong className="active-text">
                {profile.status || "ACTIVE"}
              </strong>
            </div>

            <div className="info-row">
              <span>Organization Type</span>

              <strong>
                {profile.organizationType ||
                  "Not provided"}
              </strong>
            </div>

            <div className="info-row">
              <span>Registration / License</span>

              <strong>
                {profile.registrationNumber ||
                  "Not provided"}
              </strong>
            </div>

            <div className="info-row">
              <span>Verification Document</span>

              <strong>
                {profile.verificationDocument
                  ? profile.verificationDocument
                  : "Not provided"}
              </strong>
            </div>

            <div className="info-row">
              <span>Authentication</span>

              <strong>
                JWT Protected
              </strong>
            </div>

          </div>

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

        /* MESSAGES */

        .message {
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 8px;
          padding: 10px 12px;
          margin-bottom: 12px;
          font-size: 10px;
          font-weight: 600;
        }

        .error-message {
          background: #fff0f2;
          color: #b4233f;
          border: 1px solid #f4cbd3;
        }

        .success-message {
          background: #edf8f1;
          color: #39825b;
          border: 1px solid #cde9d7;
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
          min-width: 0;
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

        .edit-actions {
          display: flex;
          align-items: center;
          gap: 7px;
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
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-button:hover,
        .save-button:hover {
          background: #922544;
        }

        .save-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .cancel-button {
          border: 1px solid #eadfe2;
          background: white;
          color: #735e67;
          border-radius: 8px;
          height: 34px;
          padding: 0 12px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .small-spinner {
          animation: spin 1s linear infinite;
        }

        /* GRID */

        .content-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }

        .card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 12px;
          padding: 18px;
        }

        .card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 18px;
        }

        .card-header > svg {
          color: #a92d52;
        }

        .card-label {
          margin: 0 0 4px;
          color: #a9959d;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.1em;
        }

        .card-header h3 {
          margin: 0;
          color: #3f2931;
          font-size: 14px;
          font-weight: 800;
        }

        /* FORM */

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .field {
          min-width: 0;
        }

        .field label {
          display: block;
          margin-bottom: 6px;
          color: #624d56;
          font-size: 9px;
          font-weight: 700;
        }

        .input-wrapper {
          height: 38px;
          border: 1px solid #eadfe2;
          background: #fcfafb;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 10px;
        }

        .input-wrapper svg {
          color: #a9959d;
          flex-shrink: 0;
        }

        .input-wrapper input,
        .input-wrapper select {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #3f2931;
          font-family: inherit;
          font-size: 10px;
          min-width: 0;
        }

        .input-wrapper input:disabled,
        .input-wrapper select:disabled {
          color: #5f4c54;
          cursor: default;
        }

        .field-note {
          display: block;
          margin-top: 5px;
          color: #a9959d;
          font-size: 8px;
        }

        /* ACCOUNT */

        .account-card {
          margin-bottom: 30px;
        }

        .info-list {
          display: flex;
          flex-direction: column;
        }

        .info-row {
          min-height: 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border-bottom: 1px solid #f1e9eb;
          font-size: 10px;
        }

        .info-row:last-child {
          border-bottom: none;
        }

        .info-row span {
          color: #8f7b83;
        }

        .info-row strong {
          color: #4d3942;
          font-size: 10px;
          text-align: right;
          max-width: 55%;
          word-break: break-word;
        }

        .active-text {
          color: #39825b !important;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 950px) {

          .content-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 650px) {

          .profile-page {
            padding: 18px;
          }

          .page-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-hero {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .profile-identity {
            width: calc(100% - 80px);
          }

          .edit-button,
          .edit-actions {
            width: 100%;
          }

          .edit-button,
          .save-button,
          .cancel-button {
            justify-content: center;
          }

          .edit-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .info-row {
            align-items: flex-start;
            flex-direction: column;
            justify-content: center;
            gap: 3px;
            padding: 9px 0;
          }

          .info-row strong {
            max-width: 100%;
            text-align: left;
          }

        }

      `}</style>
    </NgoLayout>
  );
};

export default NgoProfile;