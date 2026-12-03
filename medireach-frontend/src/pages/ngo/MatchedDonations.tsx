import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  MapPin,
  PackageCheck,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import NgoLayout from "../../components/NgoLayout";

import {
  formatDate,
  ngoApi,
} from "../../api/ngoApi";

import type {
  Donation,
} from "../../api/ngoApi";

type Tab =
  | "Awaiting Response"
  | "To Collect"
  | "Collected"
  | "Distributed";

const MatchedDonations: React.FC = () => {
  const navigate = useNavigate();

  const [availableDonations, setAvailableDonations] = useState<Donation[]>(
    []
  );

  const [myDonations, setMyDonations] = useState<Donation[]>([]);

  const [activeTab, setActiveTab] =
    useState<Tab>("Awaiting Response");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const loadDonations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [available, mine] = await Promise.all([
        ngoApi.getAvailableDonations(),
        ngoApi.getMyDonations(),
      ]);

      setAvailableDonations(
        Array.isArray(available) ? available : []
      );

      setMyDonations(
        Array.isArray(mine) ? mine : []
      );
    } catch (err) {
      console.error("Failed to load donations:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load donations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  /*
   * ============================================================
   * ACTIONS
   * ============================================================
   */

  const handleAccept = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.acceptDonation(id);

      await loadDonations();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to accept donation."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.declineDonation(id);

      await loadDonations();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to decline donation."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleCollect = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.collectDonation(id);

      await loadDonations();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark donation as collected."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDistribute = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.distributeDonation(id);

      await loadDonations();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark donation as distributed."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /*
   * ============================================================
   * FILTERS
   * ============================================================
   */

  const awaitingDonations = availableDonations.filter(
    (donation) =>
      donation.status === "APPROVED" &&
      donation.ngoId == null
  );

  const acceptedDonations = myDonations.filter(
    (donation) =>
      donation.status === "ACCEPTED"
  );

  const collectedDonations = myDonations.filter(
    (donation) =>
      donation.status === "COLLECTED"
  );

  const distributedDonations = myDonations.filter(
    (donation) =>
      donation.status === "DISTRIBUTED"
  );

  const filteredDonations = useMemo(() => {
    switch (activeTab) {
      case "Awaiting Response":
        return awaitingDonations;

      case "To Collect":
        return acceptedDonations;

      case "Collected":
        return collectedDonations;

      case "Distributed":
        return distributedDonations;

      default:
        return [];
    }
  }, [
    activeTab,
    availableDonations,
    myDonations,
  ]);

  const getDate = (donation: Donation) => {
    if (activeTab === "To Collect") {
      return formatDate(
        donation.acceptedAt
      );
    }

    if (activeTab === "Collected") {
      return formatDate(
        donation.collectedAt
      );
    }

    if (activeTab === "Distributed") {
      return formatDate(
        donation.distributedAt
      );
    }

    return formatDate(
      donation.reviewedAt || donation.createdAt
    );
  };

  return (
    <NgoLayout>
      <div className="matched-page">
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
              <h1>Matched Donations</h1>

              <p>
                View verified medicines and manage their collection
                and distribution status.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadDonations}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "spinning" : ""}
              />

              Refresh
            </button>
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
              activeTab === "Awaiting Response"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("Awaiting Response")
            }
          >
            <Clock size={17} />
            Awaiting Response

            <span className="count">
              {awaitingDonations.length}
            </span>
          </button>

          <button
            className={`tab ${
              activeTab === "To Collect"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("To Collect")
            }
          >
            <PackageCheck size={17} />
            To Collect

            <span className="count">
              {acceptedDonations.length}
            </span>
          </button>

          <button
            className={`tab ${
              activeTab === "Collected"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("Collected")
            }
          >
            <CheckCircle size={17} />
            Collected

            <span className="count">
              {collectedDonations.length}
            </span>
          </button>

          <button
            className={`tab ${
              activeTab === "Distributed"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setActiveTab("Distributed")
            }
          >
            <CheckCircle size={17} />
            Distributed

            <span className="count">
              {distributedDonations.length}
            </span>
          </button>
        </div>

        {/* TABLE */}
        <div className="table-card">
          <div className="table-header">
            <div>
              <h2>
                {activeTab}
              </h2>

              <p>
                {activeTab === "Awaiting Response"
                  ? "Approved donations available for your organization."
                  : activeTab === "To Collect"
                  ? "Donations accepted by your organization and waiting for collection."
                  : activeTab === "Collected"
                  ? "Donations collected by your organization."
                  : "Donations distributed by your organization."}
              </p>
            </div>

            <span className="result-count">
              {filteredDonations.length} result
              {filteredDonations.length !== 1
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

              <h3>Loading donations...</h3>

              <p>
                Reading donation data from the backend.
              </p>
            </div>
          ) : filteredDonations.length === 0 ? (
            <div className="empty-state">
              <PackageCheck size={42} />

              <h3>
                No donations
              </h3>

              <p>
                There are no donations in this section.
              </p>
            </div>
          ) : (
            <>
              <div className="desktop-table">
                <table>
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Quantity</th>
                      <th>Donor ID</th>
                      <th>Location</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDonations.map(
                      (donation) => (
                        <tr key={donation.id}>
                          <td>
                            <div className="medicine-name">
                              <div className="medicine-icon">
                                <PackageCheck size={18} />
                              </div>

                              <div>
                                <strong>
                                  {donation.medicineName}
                                </strong>

                                <span>
                                  {donation.category}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {donation.quantity} units
                          </td>

                          <td>
                            #{donation.donorId}
                          </td>

                          <td>
                            <div className="location">
                              <MapPin size={15} />

                              {donation.location ||
                                "Location unavailable"}
                            </div>
                          </td>

                          <td>
                            {getDate(donation)}
                          </td>

                          <td>
                            <div className="action-buttons">
                              {activeTab ===
                                "Awaiting Response" && (
                                <>
                                  <button
                                    className="accept-button"
                                    disabled={
                                      actionLoading ===
                                      donation.id
                                    }
                                    onClick={() =>
                                      handleAccept(
                                        donation.id
                                      )
                                    }
                                  >
                                    {actionLoading ===
                                    donation.id
                                      ? "..."
                                      : "Accept"}
                                  </button>

                                  <button
                                    className="decline-button"
                                    disabled={
                                      actionLoading ===
                                      donation.id
                                    }
                                    onClick={() =>
                                      handleDecline(
                                        donation.id
                                      )
                                    }
                                  >
                                    <XCircle size={14} />
                                    Decline
                                  </button>
                                </>
                              )}

                              {activeTab ===
                                "To Collect" && (
                                <button
                                  className="collect-button"
                                  disabled={
                                    actionLoading ===
                                    donation.id
                                  }
                                  onClick={() =>
                                    handleCollect(
                                      donation.id
                                    )
                                  }
                                >
                                  <PackageCheck size={14} />
                                  {actionLoading ===
                                  donation.id
                                    ? "..."
                                    : "Mark Collected"}
                                </button>
                              )}

                              {activeTab ===
                                "Collected" && (
                                <button
                                  className="distribute-button"
                                  disabled={
                                    actionLoading ===
                                    donation.id
                                  }
                                  onClick={() =>
                                    handleDistribute(
                                      donation.id
                                    )
                                  }
                                >
                                  <CheckCircle size={14} />
                                  {actionLoading ===
                                  donation.id
                                    ? "..."
                                    : "Mark Distributed"}
                                </button>
                              )}

                              {activeTab ===
                                "Distributed" && (
                                <span className="completed">
                                  <CheckCircle size={14} />
                                  Completed
                                </span>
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
                {filteredDonations.map(
                  (donation) => (
                    <div
                      className="donation-card"
                      key={donation.id}
                    >
                      <div className="card-top">
                        <div className="medicine-name">
                          <div className="medicine-icon">
                            <PackageCheck size={18} />
                          </div>

                          <div>
                            <strong>
                              {donation.medicineName}
                            </strong>

                            <span>
                              {donation.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="info-grid">
                        <div>
                          <span>Quantity</span>
                          <strong>
                            {donation.quantity}
                          </strong>
                        </div>

                        <div>
                          <span>Donor</span>
                          <strong>
                            #{donation.donorId}
                          </strong>
                        </div>

                        <div>
                          <span>Location</span>
                          <strong>
                            {donation.location ||
                              "Unavailable"}
                          </strong>
                        </div>

                        <div>
                          <span>Date</span>
                          <strong>
                            {getDate(donation)}
                          </strong>
                        </div>
                      </div>

                      <div className="mobile-actions">
                        {activeTab ===
                          "Awaiting Response" && (
                          <>
                            <button
                              className="accept-button"
                              disabled={
                                actionLoading ===
                                donation.id
                              }
                              onClick={() =>
                                handleAccept(
                                  donation.id
                                )
                              }
                            >
                              Accept
                            </button>

                            <button
                              className="decline-button"
                              disabled={
                                actionLoading ===
                                donation.id
                              }
                              onClick={() =>
                                handleDecline(
                                  donation.id
                                )
                              }
                            >
                              Decline
                            </button>
                          </>
                        )}

                        {activeTab === "To Collect" && (
                          <button
                            className="collect-button full-width"
                            disabled={
                              actionLoading ===
                              donation.id
                            }
                            onClick={() =>
                              handleCollect(
                                donation.id
                              )
                            }
                          >
                            Mark Collected
                          </button>
                        )}

                        {activeTab === "Collected" && (
                          <button
                            className="distribute-button full-width"
                            disabled={
                              actionLoading ===
                              donation.id
                            }
                            onClick={() =>
                              handleDistribute(
                                donation.id
                              )
                            }
                          >
                            Mark Distributed
                          </button>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </>
          )}

          <div className="showing-text">
            Showing {filteredDonations.length} donation
            {filteredDonations.length !== 1
              ? "s"
              : ""}
          </div>
        </div>
      </div>

      <style>{`
        .matched-page {
          padding: 28px;
          max-width: 1400px;
          margin: 0 auto;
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
          margin-bottom: 18px;
          padding: 0;
        }

        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
        }

        .page-header h1 {
          margin: 0 0 7px;
          font-size: 30px;
          font-weight: 750;
        }

        .page-header p {
          margin: 0;
          color: #7c6870;
          font-size: 15px;
        }

        .refresh-button {
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
          border-radius: 9px;
          padding: 9px 13px;
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          font-weight: 700;
        }

        .refresh-button:disabled {
          opacity: .6;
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
          background: #fff;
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
          font-size: 14px;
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

        .table-header {
          padding: 23px 24px;
          border-bottom: 1px solid #eee4e7;
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .table-header h2 {
          margin: 0 0 5px;
          font-size: 18px;
        }

        .table-header p {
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
          background: #fcf8f9;
          color: #79666e;
          font-size: 12px;
          text-transform: uppercase;
          padding: 14px 18px;
          border-bottom: 1px solid #eee4e7;
        }

        td {
          padding: 17px 18px;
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
          display: block;
          color: #3f2931;
          margin-bottom: 4px;
        }

        .medicine-name span {
          display: block;
          font-size: 11px;
          color: #89757d;
        }

        .location {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #6e5a62;
        }

        .action-buttons {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .accept-button,
        .decline-button,
        .collect-button,
        .distribute-button {
          border: none;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        .accept-button {
          background: #a92d52;
          color: white;
        }

        .decline-button {
          background: #f8eef0;
          color: #a92d52;
        }

        .collect-button {
          background: #efe9ff;
          color: #6646b8;
        }

        .distribute-button {
          background: #edf7f0;
          color: #397453;
        }

        .completed {
          color: #397453;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 700;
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
          margin: 0;
          font-size: 14px;
        }

        .mobile-cards {
          display: none;
        }

        .showing-text {
          padding: 17px 24px;
          border-top: 1px solid #eee4e7;
          color: #89757d;
          font-size: 13px;
        }

        @media (max-width: 900px) {
          .desktop-table {
            overflow-x: auto;
          }

          table {
            min-width: 950px;
          }
        }

        @media (max-width: 700px) {
          .matched-page {
            padding: 18px 14px;
          }

          .header-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .tabs-card {
            overflow-x: auto;
          }

          .tab {
            white-space: nowrap;
            padding: 11px 13px;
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

          .donation-card {
            border: 1px solid #eadfe2;
            border-radius: 13px;
            padding: 15px;
            background: #fff;
          }

          .card-top {
            margin-bottom: 16px;
          }

          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 13px;
            margin-bottom: 15px;
          }

          .info-grid div {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }

          .info-grid span {
            font-size: 11px;
            color: #8a757d;
          }

          .info-grid strong {
            font-size: 13px;
            color: #4c3941;
          }

          .mobile-actions {
            display: flex;
            gap: 8px;
          }

          .mobile-actions button {
            flex: 1;
          }
        }
      `}</style>
    </NgoLayout>
  );
};

export default MatchedDonations;