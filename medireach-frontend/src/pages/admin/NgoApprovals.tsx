import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle,
  XCircle,
  Search,
  MapPin,
  Clock,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { API_BASE_URL } from "../../config/api";

type NgoStatus = "Pending" | "Approved" | "Rejected";

interface Ngo {
  id: number;
  name: string;
  email: string;
  role: string;
  status: NgoStatus;
}

const NgoApprovals: React.FC = () => {
  const navigate = useNavigate();

  const [ngos, setNgos] = useState<Ngo[]>([]);
  const [activeTab, setActiveTab] =
    useState<NgoStatus>("Pending");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // GET PENDING NGOS
  // =====================================================

  const fetchPendingNgos = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Admin login session not found.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/admin/ngos/pending`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load NGOs: ${response.status}`
        );
      }

      const data = await response.json();

      const formattedNgos: Ngo[] = data.map(
        (user: {
          id: number;
          name: string;
          email: string;
          role: string;
          status: string;
        }) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status:
            user.status === "ACTIVE"
              ? "Approved"
              : user.status === "REJECTED"
              ? "Rejected"
              : "Pending",
        })
      );

      setNgos(formattedNgos);

    } catch (err) {
      console.error(err);
      setError(
        "Unable to load NGO / Clinic registrations."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load pending NGOs when page opens
  useEffect(() => {
    fetchPendingNgos();
  }, []);

  // =====================================================
  // APPROVE NGO
  // =====================================================

  const approveNgo = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/ngo/${id}/approve`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Approval failed: ${response.status}`
        );
      }

      // Update frontend immediately
      setNgos((currentNgos) =>
        currentNgos.map((ngo) =>
          ngo.id === id
            ? {
                ...ngo,
                status: "Approved",
              }
            : ngo
        )
      );

      setSuccess(
        "NGO / Clinic approved successfully."
      );

    } catch (err) {
      console.error(err);

      setError(
        "Unable to approve this NGO / Clinic."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // =====================================================
  // REJECT NGO
  // =====================================================

  const rejectNgo = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/ngo/${id}/reject`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Rejection failed: ${response.status}`
        );
      }

      setNgos((currentNgos) =>
        currentNgos.map((ngo) =>
          ngo.id === id
            ? {
                ...ngo,
                status: "Rejected",
              }
            : ngo
        )
      );

      setSuccess(
        "NGO / Clinic rejected successfully."
      );

    } catch (err) {
      console.error(err);

      setError(
        "Unable to reject this NGO / Clinic."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // =====================================================
  // COUNTS
  // =====================================================

  const pendingCount = ngos.filter(
    (ngo) => ngo.status === "Pending"
  ).length;

  const approvedCount = ngos.filter(
    (ngo) => ngo.status === "Approved"
  ).length;

  const rejectedCount = ngos.filter(
    (ngo) => ngo.status === "Rejected"
  ).length;

  // =====================================================
  // SEARCH + FILTER
  // =====================================================

  const filteredNgos = useMemo(() => {
    return ngos.filter((ngo) => {
      const matchesStatus =
        ngo.status === activeTab;

      const searchText =
        search.toLowerCase().trim();

      const matchesSearch =
        ngo.name
          .toLowerCase()
          .includes(searchText) ||
        ngo.email
          .toLowerCase()
          .includes(searchText);

      return (
        matchesStatus &&
        matchesSearch
      );
    });
  }, [ngos, activeTab, search]);

  return (
    <AdminLayout>

      <div className="ngo-approvals-page">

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
              ADMIN CONTROL CENTER
            </p>

            <h1>
              NGO Approvals
            </h1>

            <p className="subtitle">
              Review and manage NGO / Clinic
              registrations before they can
              participate in MediReach.
            </p>

          </div>

          <div className="approval-note">

            <Building2 size={16} />

            <span>
              New NGO / Clinic registrations
              stay disabled until approved.
            </span>

          </div>

        </div>

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="success-message">
            <CheckCircle size={15} />
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="error-message">
            <XCircle size={15} />
            {error}
          </div>
        )}

        {/* TABS */}

        <div className="tabs">

          <button
            className={
              activeTab === "Pending"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("Pending")
            }
          >
            Pending
            <span>{pendingCount}</span>
          </button>

          <button
            className={
              activeTab === "Approved"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("Approved")
            }
          >
            Approved
            <span>{approvedCount}</span>
          </button>

          <button
            className={
              activeTab === "Rejected"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("Rejected")
            }
          >
            Rejected
            <span>{rejectedCount}</span>
          </button>

        </div>

        {/* SEARCH */}

        <div className="search-box">

          <Search size={16} />

          <input
            type="text"
            placeholder="Search organization or email..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="loading-state">

            <div className="loader"></div>

            <p>
              Loading NGO / Clinic registrations...
            </p>

          </div>

        ) : (

          <>
            {/* DESKTOP TABLE */}

            <div className="table-card">

              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>
                      <th>Organization</th>
                      <th>Email</th>
                      <th>Address</th>
                      <th>Registered</th>
                      <th>Action</th>
                    </tr>

                  </thead>

                  <tbody>

                    {filteredNgos.map((ngo) => (

                      <tr key={ngo.id}>

                        {/* ORGANIZATION */}

                        <td>

                          <div className="organization">

                            <div className="organization-icon">
                              <Building2 size={16} />
                            </div>

                            <div>

                              <strong>
                                {ngo.name}
                              </strong>

                              <span>
                                NGO / Clinic
                              </span>

                            </div>

                          </div>

                        </td>

                        {/* EMAIL */}

                        <td className="email">
                          {ngo.email}
                        </td>

                        {/* ADDRESS */}

                        <td>

                          <div className="address">

                            <MapPin size={12} />

                            <span>
                              Not provided yet
                            </span>

                          </div>

                        </td>

                        {/* REGISTERED */}

                        <td>

                          <div className="registered">

                            <Clock size={12} />

                            <span>
                              Recently registered
                            </span>

                          </div>

                        </td>

                        {/* ACTION */}

                        <td>

                          {ngo.status === "Pending" ? (

                            <div className="actions">

                              <button
                                className="approve-button"
                                disabled={
                                  actionLoading ===
                                  ngo.id
                                }
                                onClick={() =>
                                  approveNgo(
                                    ngo.id
                                  )
                                }
                              >

                                <CheckCircle
                                  size={13}
                                />

                                {actionLoading ===
                                ngo.id
                                  ? "Processing..."
                                  : "Approve"}

                              </button>

                              <button
                                className="reject-button"
                                disabled={
                                  actionLoading ===
                                  ngo.id
                                }
                                onClick={() =>
                                  rejectNgo(
                                    ngo.id
                                  )
                                }
                              >

                                <XCircle
                                  size={13}
                                />

                                Reject

                              </button>

                            </div>

                          ) : (

                            <span
                              className={`status-badge ${
                                ngo.status.toLowerCase()
                              }`}
                            >
                              {ngo.status}
                            </span>

                          )}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

                {filteredNgos.length === 0 && (

                  <div className="empty-state">

                    <Building2 size={28} />

                    <strong>
                      No organizations found
                    </strong>

                    <span>
                      Try changing your search
                      or selected tab.
                    </span>

                  </div>

                )}

              </div>

            </div>

            {/* MOBILE CARDS */}

            <div className="mobile-list">

              {filteredNgos.map((ngo) => (

                <div
                  className="ngo-card"
                  key={ngo.id}
                >

                  <div className="ngo-card-header">

                    <div className="organization">

                      <div className="organization-icon">
                        <Building2 size={16} />
                      </div>

                      <div>

                        <strong>
                          {ngo.name}
                        </strong>

                        <span>
                          NGO / Clinic
                        </span>

                      </div>

                    </div>

                    {ngo.status !==
                      "Pending" && (

                      <span
                        className={`status-badge ${
                          ngo.status.toLowerCase()
                        }`}
                      >
                        {ngo.status}
                      </span>

                    )}

                  </div>

                  <div className="mobile-detail">

                    <span>Email</span>

                    <strong>
                      {ngo.email}
                    </strong>

                  </div>

                  <div className="mobile-detail">

                    <span>Address</span>

                    <strong className="address">

                      <MapPin size={12} />

                      Not provided yet

                    </strong>

                  </div>

                  <div className="mobile-detail">

                    <span>Registered</span>

                    <strong className="registered">

                      <Clock size={12} />

                      Recently registered

                    </strong>

                  </div>

                  {ngo.status === "Pending" && (

                    <div className="mobile-actions">

                      <button
                        className="approve-button"
                        disabled={
                          actionLoading ===
                          ngo.id
                        }
                        onClick={() =>
                          approveNgo(
                            ngo.id
                          )
                        }
                      >

                        <CheckCircle size={13} />

                        {actionLoading ===
                        ngo.id
                          ? "Processing..."
                          : "Approve"}

                      </button>

                      <button
                        className="reject-button"
                        disabled={
                          actionLoading ===
                          ngo.id
                        }
                        onClick={() =>
                          rejectNgo(
                            ngo.id
                          )
                        }
                      >

                        <XCircle size={13} />

                        Reject

                      </button>

                    </div>

                  )}

                </div>

              ))}

            </div>

          </>

        )}

      </div>

      <style>{`

        .ngo-approvals-page {
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }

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

        .approval-note {
          max-width: 300px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          border-radius: 9px;
          background: #fff7f9;
          border: 1px solid #f1dce2;
          color: #8f6672;
          font-size: 8px;
          line-height: 1.5;
        }

        .approval-note svg {
          color: #a92d52;
          flex-shrink: 0;
        }

        .success-message,
        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          border-radius: 9px;
          margin-bottom: 15px;
          font-size: 9px;
          font-weight: 700;
        }

        .success-message {
          background: #edf8f1;
          border: 1px solid #d6ecde;
          color: #39825b;
        }

        .error-message {
          background: #fff0f2;
          border: 1px solid #f0d9de;
          color: #b14a60;
        }

        .tabs {
          display: flex;
          gap: 5px;
          border-bottom: 1px solid #eadfe2;
          margin-bottom: 15px;
        }

        .tab {
          border: none;
          background: transparent;
          color: #8f7b83;
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
          border-bottom: 2px solid transparent;
        }

        .tab span {
          min-width: 18px;
          height: 18px;
          border-radius: 10px;
          background: #f2eaec;
          color: #806d75;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 7px;
        }

        .tab.active {
          color: #a92d52;
          border-bottom-color: #a92d52;
        }

        .tab.active span {
          background: #f9e9ee;
          color: #a92d52;
        }

        .search-box {
          height: 38px;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 12px;
          margin-bottom: 14px;
        }

        .search-box svg {
          color: #a8959d;
          flex-shrink: 0;
        }

        .search-box input {
          width: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #3f2931;
          font-family: inherit;
          font-size: 9px;
        }

        .search-box input::placeholder {
          color: #b2a4a9;
        }

        .table-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          overflow: hidden;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 800px;
        }

        th {
          background: #fcf8f9;
          color: #9b888f;
          text-align: left;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 12px 15px;
          border-bottom: 1px solid #eadfe2;
        }

        td {
          padding: 14px 15px;
          border-bottom: 1px solid #f3edef;
          color: #806d75;
          font-size: 8px;
        }

        tr:last-child td {
          border-bottom: none;
        }

        .organization {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .organization-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .organization strong {
          display: block;
          color: #3f2931;
          font-size: 9px;
          margin-bottom: 3px;
        }

        .organization span {
          display: block;
          color: #aa9aa0;
          font-size: 7px;
        }

        .email {
          color: #6f5d65;
        }

        .address,
        .registered {
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }

        .address svg {
          color: #a92d52;
        }

        .registered svg {
          color: #aa9aa0;
        }

        .actions {
          display: flex;
          gap: 5px;
        }

        .approve-button,
        .reject-button {
          border-radius: 6px;
          padding: 7px 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          font-family: inherit;
          font-size: 7px;
          font-weight: 750;
          cursor: pointer;
        }

        .approve-button:disabled,
        .reject-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .approve-button {
          border: 1px solid #d6ecde;
          background: #f0faf4;
          color: #39825b;
        }

        .approve-button:hover:not(:disabled) {
          background: #e4f6eb;
        }

        .reject-button {
          border: 1px solid #f0d9de;
          background: #fff7f8;
          color: #b14a60;
        }

        .reject-button:hover:not(:disabled) {
          background: #fbecef;
        }

        .status-badge {
          display: inline-flex;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 7px;
          font-weight: 750;
        }

        .status-badge.approved {
          background: #edf8f1;
          color: #39825b;
        }

        .status-badge.rejected {
          background: #fff0f2;
          color: #b14a60;
        }

        .empty-state,
        .loading-state {
          padding: 50px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: #a8959d;
        }

        .empty-state strong,
        .loading-state p {
          color: #6f5d65;
          font-size: 10px;
        }

        .empty-state span {
          font-size: 8px;
        }

        .loader {
          width: 25px;
          height: 25px;
          border: 3px solid #eadfe2;
          border-top-color: #a92d52;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .mobile-list {
          display: none;
        }

        @media (max-width: 900px) {

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .approval-note {
            max-width: none;
          }

        }

        @media (max-width: 700px) {

          .ngo-approvals-page {
            padding: 20px 15px;
          }

          .table-card {
            display: none;
          }

          .mobile-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .ngo-card {
            background: white;
            border: 1px solid #eadfe2;
            border-radius: 11px;
            padding: 15px;
          }

          .ngo-card-header {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 15px;
          }

          .mobile-detail {
            padding: 8px 0;
            border-top: 1px solid #f3edef;
          }

          .mobile-detail span {
            display: block;
            color: #aa9aa0;
            font-size: 7px;
            margin-bottom: 3px;
          }

          .mobile-detail strong {
            display: block;
            color: #5e4b53;
            font-size: 8px;
          }

          .mobile-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 7px;
            margin-top: 10px;
          }

          .mobile-actions button {
            padding: 9px;
          }

        }

      `}</style>

    </AdminLayout>
  );
};

export default NgoApprovals;