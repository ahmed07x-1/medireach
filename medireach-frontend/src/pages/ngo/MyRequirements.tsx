import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  ClipboardList,
  Pencil,
  Pause,
  Play,
  RefreshCw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import NgoLayout from "../../components/NgoLayout";

import {
  formatDate,
  ngoApi,
} from "../../api/ngoApi";

import type {
  Requirement,
} from "../../api/ngoApi";

type RequirementStatus =
  | "ACTIVE"
  | "PAUSED";

const MyRequirements: React.FC = () => {
  const navigate = useNavigate();

  const [requirements, setRequirements] =
    useState<Requirement[]>([]);

  const [activeTab, setActiveTab] =
    useState<RequirementStatus>("ACTIVE");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const loadRequirements = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await ngoApi.getRequirements();

        setRequirements(
          Array.isArray(data) ? data : []
        );
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load requirements."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadRequirements();
  }, [loadRequirements]);

  const filteredRequirements =
    requirements.filter(
      (requirement) =>
        requirement.status === activeTab
    );

  const updateStatus = async (
    requirement: Requirement,
    status: RequirementStatus
  ) => {
    try {
      setActionLoading(requirement.id);
      setError("");

      await ngoApi.updateRequirement(
        requirement.id,
        {
          medicineName:
            requirement.medicineName,

          category:
            requirement.category,

          quantity:
            requirement.quantity,

          priority:
            requirement.priority,

          notes:
            requirement.notes || "",

          status,
        }
      );

      await loadRequirements();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update requirement."
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <NgoLayout>
      <div className="requirements-page">
        <div className="page-header">
          <button
            className="back-button"
            onClick={() =>
              navigate("/ngo/dashboard")
            }
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="header-row">
            <div>
              <h1>My Requirements</h1>

              <p>
                Manage the medicines your organization currently needs.
              </p>
            </div>

            <div className="header-actions">
              <button
                className="refresh-button"
                onClick={loadRequirements}
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={
                    loading ? "spinning" : ""
                  }
                />

                Refresh
              </button>

              <button
                className="new-button"
                onClick={() =>
                  navigate(
                    "/ngo/requirements/new"
                  )
                }
              >
                + Post New Requirement
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* TABS */}
        <div className="tabs-card">
          <button
            className={`tab ${
              activeTab === "ACTIVE"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("ACTIVE")
            }
          >
            <ClipboardList size={17} />

            Active

            <span className="count">
              {
                requirements.filter(
                  (item) =>
                    item.status === "ACTIVE"
                ).length
              }
            </span>
          </button>

          <button
            className={`tab ${
              activeTab === "PAUSED"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("PAUSED")
            }
          >
            <Pause size={17} />

            Paused

            <span className="count">
              {
                requirements.filter(
                  (item) =>
                    item.status === "PAUSED"
                ).length
              }
            </span>
          </button>
        </div>

        {/* TABLE */}
        <div className="table-card">
          <div className="table-title">
            <div>
              <h2>
                {activeTab === "ACTIVE"
                  ? "Active Requirements"
                  : "Paused Requirements"}
              </h2>

              <p>
                {activeTab === "ACTIVE"
                  ? "Requirements currently active for your organization."
                  : "Requirements currently paused."}
              </p>
            </div>

            <span className="result-count">
              {filteredRequirements.length} result
              {filteredRequirements.length !== 1
                ? "s"
                : ""}
            </span>
          </div>

          {loading ? (
            <div className="empty-state">
              <RefreshCw
                size={40}
                className="spinning"
              />

              <h3>
                Loading requirements...
              </h3>

              <p>
                Reading your requirements from the backend.
              </p>
            </div>
          ) : filteredRequirements.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={42} />

              <h3>
                No requirements
              </h3>

              <p>
                There are no requirements in this section.
              </p>

              {activeTab === "ACTIVE" && (
                <button
                  className="empty-button"
                  onClick={() =>
                    navigate(
                      "/ngo/requirements/new"
                    )
                  }
                >
                  Post a Requirement
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="desktop-table">
                <table>
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Priority</th>
                      <th>Posted</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequirements.map(
                      (requirement) => (
                        <tr
                          key={requirement.id}
                        >
                          <td>
                            <div className="medicine-name">
                              <div className="medicine-icon">
                                <ClipboardList size={18} />
                              </div>

                              <strong>
                                {
                                  requirement.medicineName
                                }
                              </strong>
                            </div>
                          </td>

                          <td>
                            {
                              requirement.category
                            }
                          </td>

                          <td>
                            {
                              requirement.quantity
                            }
                          </td>

                          <td>
                            <span
                              className={`priority ${requirement.priority.toLowerCase()}`}
                            >
                              {
                                requirement.priority
                              }
                            </span>
                          </td>

                          <td>
                            {
                              formatDate(
                                requirement.createdAt
                              )
                            }
                          </td>

                          <td>
                            <div className="actions">
                              <button
                                className="icon-button"
                                title="Edit requirement"
                                onClick={() =>
                                  navigate(
                                    `/ngo/requirements/edit/${requirement.id}`
                                  )
                                }
                              >
                                <Pencil size={16} />
                              </button>

                              {requirement.status ===
                                "ACTIVE" && (
                                <button
                                  className="pause-button"
                                  disabled={
                                    actionLoading ===
                                    requirement.id
                                  }
                                  onClick={() =>
                                    updateStatus(
                                      requirement,
                                      "PAUSED"
                                    )
                                  }
                                >
                                  <Pause size={15} />
                                  {actionLoading ===
                                  requirement.id
                                    ? "..."
                                    : "Pause"}
                                </button>
                              )}

                              {requirement.status ===
                                "PAUSED" && (
                                <button
                                  className="resume-button"
                                  disabled={
                                    actionLoading ===
                                    requirement.id
                                  }
                                  onClick={() =>
                                    updateStatus(
                                      requirement,
                                      "ACTIVE"
                                    )
                                  }
                                >
                                  <Play size={15} />
                                  {actionLoading ===
                                  requirement.id
                                    ? "..."
                                    : "Resume"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mobile-cards">
                {filteredRequirements.map(
                  (requirement) => (
                    <div
                      className="requirement-card"
                      key={requirement.id}
                    >
                      <div className="card-header">
                        <div className="medicine-name">
                          <div className="medicine-icon">
                            <ClipboardList size={18} />
                          </div>

                          <div>
                            <strong>
                              {
                                requirement.medicineName
                              }
                            </strong>

                            <span>
                              {
                                requirement.category
                              }
                            </span>
                          </div>
                        </div>

                        <span
                          className={`priority ${requirement.priority.toLowerCase()}`}
                        >
                          {
                            requirement.priority
                          }
                        </span>
                      </div>

                      <div className="mobile-info">
                        <div>
                          <span>Quantity</span>
                          <strong>
                            {
                              requirement.quantity
                            }
                          </strong>
                        </div>

                        <div>
                          <span>Posted</span>
                          <strong>
                            {
                              formatDate(
                                requirement.createdAt
                              )
                            }
                          </strong>
                        </div>
                      </div>

                      <div className="mobile-actions">
                        <button
                          className="icon-button"
                          onClick={() =>
                            navigate(
                              `/ngo/requirements/edit/${requirement.id}`
                            )
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        {requirement.status ===
                          "ACTIVE" && (
                          <button
                            className="pause-button"
                            disabled={
                              actionLoading ===
                              requirement.id
                            }
                            onClick={() =>
                              updateStatus(
                                requirement,
                                "PAUSED"
                              )
                            }
                          >
                            <Pause size={15} />
                            Pause
                          </button>
                        )}

                        {requirement.status ===
                          "PAUSED" && (
                          <button
                            className="resume-button"
                            disabled={
                              actionLoading ===
                              requirement.id
                            }
                            onClick={() =>
                              updateStatus(
                                requirement,
                                "ACTIVE"
                              )
                            }
                          >
                            <Play size={15} />
                            Resume
                          </button>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .requirements-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 28px;
          color: #3f2931;
        }

        .page-header {
          margin-bottom: 24px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          margin-bottom: 18px;
        }

        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
        }

        .page-header h1 {
          margin: 0 0 7px;
          font-size: 30px;
        }

        .page-header p {
          margin: 0;
          color: #7c6870;
          font-size: 15px;
        }

        .header-actions {
          display: flex;
          gap: 8px;
        }

        .refresh-button,
        .new-button {
          border-radius: 9px;
          padding: 10px 13px;
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-weight: 700;
          font-size: 12px;
        }

        .refresh-button {
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
        }

        .new-button {
          border: none;
          background: #a92d52;
          color: white;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-message {
          margin-bottom: 18px;
          padding: 13px 15px;
          border-radius: 10px;
          background: #fff1f3;
          border: 1px solid #f0cbd4;
          color: #a92d52;
          font-size: 13px;
        }

        .tabs-card {
          display: flex;
          gap: 6px;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          padding: 7px;
          margin-bottom: 22px;
        }

        .tab {
          border: none;
          background: transparent;
          color: #7c6870;
          padding: 13px 18px;
          border-radius: 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 650;
        }

        .tab.active {
          background: #a92d52;
          color: white;
        }

        .count {
          min-width: 22px;
          height: 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #f4e5e9;
          color: #a92d52;
          font-size: 12px;
        }

        .tab.active .count {
          background: rgba(255,255,255,.2);
          color: white;
        }

        .table-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          overflow: hidden;
        }

        .table-title {
          padding: 22px 24px;
          border-bottom: 1px solid #eee4e7;
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .table-title h2 {
          margin: 0 0 5px;
          font-size: 18px;
        }

        .table-title p {
          margin: 0;
          color: #8a757d;
          font-size: 13px;
        }

        .result-count {
          background: #f7e9ed;
          color: #a92d52;
          padding: 7px 11px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          text-align: left;
          padding: 14px 18px;
          background: #fcf8f9;
          color: #79666e;
          font-size: 11px;
          text-transform: uppercase;
          border-bottom: 1px solid #eee4e7;
        }

        td {
          padding: 16px 18px;
          border-bottom: 1px solid #f0e7e9;
          font-size: 13px;
        }

        .medicine-name {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .medicine-icon {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .medicine-name strong {
          color: #3f2931;
        }

        .medicine-name span {
          display: block;
          color: #89757d;
          font-size: 11px;
          margin-top: 4px;
        }

        .priority {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .priority.high {
          background: #fcecef;
          color: #bd394f;
        }

        .priority.medium {
          background: #fff6e6;
          color: #a86f17;
        }

        .priority.low {
          background: #edf7f0;
          color: #397453;
        }

        .actions {
          display: flex;
          gap: 6px;
          align-items: center;
          flex-wrap: wrap;
        }

        .icon-button,
        .pause-button,
        .resume-button {
          border-radius: 8px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        .icon-button {
          width: 32px;
          height: 32px;
          border: 1px solid #e3d7db;
          background: white;
          color: #765f68;
        }

        .pause-button {
          border: none;
          background: #fff1f3;
          color: #a92d52;
          padding: 8px 10px;
        }

        .resume-button {
          border: none;
          background: #edf7f0;
          color: #397453;
          padding: 8px 10px;
        }

        button:disabled {
          opacity: .6;
          cursor: default;
        }

        .empty-state {
          text-align: center;
          padding: 65px 20px;
          color: #a92d52;
        }

        .empty-state h3 {
          color: #4b3840;
          margin: 12px 0 5px;
        }

        .empty-state p {
          color: #8a757d;
          margin: 0 0 15px;
          font-size: 14px;
        }

        .empty-button {
          border: none;
          background: #a92d52;
          color: white;
          padding: 10px 15px;
          border-radius: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .mobile-cards {
          display: none;
        }

        @media (max-width: 900px) {
          .desktop-table {
            overflow-x: auto;
          }

          table {
            min-width: 850px;
          }
        }

        @media (max-width: 700px) {
          .requirements-page {
            padding: 18px 14px;
          }

          .header-row {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions button {
            flex: 1;
          }

          .desktop-table {
            display: none;
          }

          .mobile-cards {
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 14px;
          }

          .requirement-card {
            border: 1px solid #eadfe2;
            border-radius: 13px;
            padding: 15px;
          }

          .card-header {
            display: flex;
            justify-content: space-between;
            gap: 10px;
          }

          .mobile-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin: 16px 0;
          }

          .mobile-info div {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }

          .mobile-info span {
            color: #89757d;
            font-size: 11px;
          }

          .mobile-info strong {
            font-size: 13px;
          }

          .mobile-actions {
            display: flex;
            gap: 7px;
          }

          .mobile-actions button {
            flex: 1;
          }
        }
      `}</style>
    </NgoLayout>
  );
};

export default MyRequirements;