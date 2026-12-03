import React, { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCircle,
  Clock,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  ClipboardList,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import NgoLayout from "../../components/NgoLayout";
import { API_BASE_URL } from "../../config/api";

import {
  formatDate,
  ngoApi,
} from "../../api/ngoApi";

import type {
  Donation,
  Requirement,
} from "../../api/ngoApi";

const NgoDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [availableDonations, setAvailableDonations] = useState<Donation[]>(
    []
  );

  const [myDonations, setMyDonations] = useState<Donation[]>([]);

  const [requirements, setRequirements] = useState<Requirement[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [available, mine, ngoRequirements] = await Promise.all([
        ngoApi.getAvailableDonations(),
        ngoApi.getMyDonations(),
        ngoApi.getRequirements(),
      ]);

      setAvailableDonations(Array.isArray(available) ? available : []);

      setMyDonations(Array.isArray(mine) ? mine : []);

      setRequirements(
        Array.isArray(ngoRequirements) ? ngoRequirements : []
      );
    } catch (err) {
      console.error("Failed to load NGO dashboard:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /*
   * ============================================================
   * BACKEND-BASED STATISTICS
   * ============================================================
   */

  const awaitingResponse = availableDonations.length;

  const toCollect = myDonations.filter(
    (donation) => donation.status === "ACCEPTED"
  ).length;

  const distributedThisMonth = myDonations.filter((donation) => {
    if (donation.status !== "DISTRIBUTED") {
      return false;
    }

    if (!donation.distributedAt) {
      return false;
    }

    const distributedDate = new Date(donation.distributedAt);

    if (Number.isNaN(distributedDate.getTime())) {
      return false;
    }

    const now = new Date();

    return (
      distributedDate.getFullYear() === now.getFullYear() &&
      distributedDate.getMonth() === now.getMonth()
    );
  }).length;

  const activeRequirements = requirements.filter(
    (requirement) => requirement.status === "ACTIVE"
  ).length;

  /*
   * ============================================================
   * ACCEPT DONATION
   * ============================================================
   */

  const handleAccept = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.acceptDonation(id);

      await loadDashboard();
    } catch (err) {
      console.error("Failed to accept donation:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to accept donation."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /*
   * ============================================================
   * DECLINE DONATION
   * ============================================================
   */

  const handleDecline = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");

      await ngoApi.declineDonation(id);

      /*
       * Important:
       * The current backend reject endpoint does not permanently
       * remove the donation from the APPROVED pool.
       *
       * Therefore we reload from backend instead of pretending
       * that the database changed.
       */
      await loadDashboard();
    } catch (err) {
      console.error("Failed to decline donation:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to decline donation."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /*
   * ============================================================
   * DATE
   * ============================================================
   */

  const getAvailableDate = (donation: Donation) => {
    return formatDate(donation.reviewedAt || donation.createdAt);
  };

  return (
    <NgoLayout>
      <div className="ngo-dashboard">
        {/* HEADER */}
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>

            <p>
              Manage verified medicines and your organization requirements.
            </p>
          </div>

          <div className="header-actions">
            <button
              className="refresh-button"
              onClick={loadDashboard}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={loading ? "spinning" : ""}
              />
            </button>

            <button
              className="notification-btn"
              onClick={() => {
                /*
                 * Keep this button available for the notification
                 * page when that page is added to NGO routing.
                 */
                navigate("/ngo/notifications");
              }}
              title="Notifications"
            >
              <Bell size={20} />
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* WELCOME */}
        <div className="welcome-card">
          <div>
            <span className="welcome-label">
              NGO / CLINIC
            </span>

            <h2>Welcome back</h2>

            <p>
              {loading
                ? "Loading your organization data..."
                : `${availableDonations.length} verified ${
                    availableDonations.length === 1
                      ? "donation is"
                      : "donations are"
                  } currently available.`}
            </p>
          </div>

          <div className="welcome-icon">
            <PackageCheck size={42} />
          </div>
        </div>

        {/* STATISTICS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon pending">
              <Clock size={21} />
            </div>

            <div>
              <span>Awaiting Response</span>

              <strong>
                {loading ? "..." : awaitingResponse}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon collect">
              <PackageCheck size={21} />
            </div>

            <div>
              <span>To Collect</span>

              <strong>
                {loading ? "..." : toCollect}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon distributed">
              <CheckCircle size={21} />
            </div>

            <div>
              <span>Distributed This Month</span>

              <strong>
                {loading ? "..." : distributedThisMonth}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon requirements">
              <ClipboardList size={21} />
            </div>

            <div>
              <span>Active Requirements</span>

              <strong>
                {loading ? "..." : activeRequirements}
              </strong>
            </div>
          </div>
        </div>

        {/* AVAILABLE DONATIONS */}
        <div className="section-header">
          <div>
            <h2>Available Donations</h2>

            <p>
              Verified medicines waiting to be accepted by an NGO or clinic.
            </p>
          </div>

          <button
            className="view-all"
            onClick={() => navigate("/ngo/matched-donations")}
          >
            View all
          </button>
        </div>

        <div className="donation-list">
          {loading ? (
            <div className="empty-state">
              <RefreshCw size={38} className="spinning" />

              <h3>Loading donations...</h3>

              <p>
                Checking the backend for verified medicines.
              </p>
            </div>
          ) : availableDonations.length === 0 ? (
            <div className="empty-state">
              <PackageCheck size={42} />

              <h3>No donations available</h3>

              <p>
                New medicines will appear here after verification.
              </p>
            </div>
          ) : (
            availableDonations.slice(0, 5).map((donation) => (
              <div
                className="donation-card"
                key={donation.id}
              >
                <div className="medicine-icon">
                  <PackageCheck size={21} />
                </div>

                <div className="donation-info">
                  <div className="medicine-title">
                    <h3>
                      {donation.medicineName}
                    </h3>

                    <span>
                      {donation.quantity}{" "}
                      {donation.quantity === 1
                        ? "unit"
                        : "units"}
                    </span>
                  </div>

                  <div className="donation-meta">
                    <Clock size={14} />

                    {getAvailableDate(donation)}

                    {donation.location && (
                      <>
                        <span className="separator">
                          •
                        </span>

                        <MapPin size={14} />

                        {donation.location}
                      </>
                    )}
                  </div>

                  {donation.category && (
                    <div className="category-text">
                      Category: {donation.category}
                    </div>
                  )}
                </div>

                <div className="donation-actions">
                  <button
                    className="accept-btn"
                    disabled={actionLoading === donation.id}
                    onClick={() =>
                      handleAccept(donation.id)
                    }
                  >
                    {actionLoading === donation.id
                      ? "..."
                      : "Accept"}
                  </button>

                  <button
                    className="decline-btn"
                    disabled={actionLoading === donation.id}
                    onClick={() =>
                      handleDecline(donation.id)
                    }
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* BOTTOM GRID */}
        <div className="bottom-grid">
          <div className="collection-card">
            <div className="card-heading">
              <div className="heading-icon">
                <PackageCheck size={20} />
              </div>

              <div>
                <h2>Pending Collection</h2>

                <p>
                  Donations accepted and ready for pickup.
                </p>
              </div>
            </div>

            <div className="collection-number">
              <strong>{loading ? "..." : toCollect}</strong>

              <span>donations</span>
            </div>

            <button
              className="secondary-btn"
              onClick={() =>
                navigate("/ngo/matched-donations")
              }
            >
              View Collections
            </button>
          </div>

          <div className="requirement-card">
            <div className="card-heading">
              <div className="heading-icon">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2>My Requirements</h2>

                <p>
                  Manage medicines currently required by your organization.
                </p>
              </div>
            </div>

            <div className="requirement-summary">
              <strong>
                {loading ? "..." : activeRequirements}
              </strong>

              <span>active requirements</span>
            </div>

            <button
              className="primary-btn"
              onClick={() =>
                navigate("/ngo/requirements")
              }
            >
              Manage Requirements
            </button>
          </div>
        </div>

        {/* SEARCH */}
        <div
          className="search-banner"
          onClick={() => navigate("/ngo/search")}
        >
          <div className="search-banner-icon">
            <Search size={21} />
          </div>

          <div>
            <h3>Search Donations</h3>

            <p>
              Browse all verified donations currently available.
            </p>
          </div>

          <Search
            size={19}
            className="search-arrow"
          />
        </div>
      </div>

      <style>{`
        .ngo-dashboard {
          max-width: 1150px;
          margin: 0 auto;
          padding: 30px 24px 50px;
          color: #3f2931;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .dashboard-header h1 {
          margin: 0;
          font-size: 29px;
          font-weight: 700;
        }

        .dashboard-header p {
          margin: 5px 0 0;
          color: #806c73;
          font-size: 14px;
        }

        .header-actions {
          display: flex;
          gap: 8px;
        }

        .refresh-button,
        .notification-btn {
          width: 43px;
          height: 43px;
          border-radius: 12px;
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .refresh-button:disabled {
          opacity: .6;
          cursor: default;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        .error-message {
          padding: 13px 16px;
          margin-bottom: 18px;
          border-radius: 10px;
          background: #fff1f3;
          border: 1px solid #f0cbd4;
          color: #a51f48;
          font-size: 13px;
        }

        .welcome-card {
          background: linear-gradient(
            135deg,
            #a92d52,
            #c44b70
          );
          color: white;
          border-radius: 18px;
          padding: 27px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .welcome-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          opacity: .85;
        }

        .welcome-card h2 {
          margin: 7px 0 6px;
          font-size: 23px;
        }

        .welcome-card p {
          margin: 0;
          font-size: 13px;
          opacity: .9;
        }

        .welcome-icon {
          width: 75px;
          height: 75px;
          border-radius: 22px;
          background: rgba(255,255,255,.14);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 17px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.pending {
          background: #fff5df;
          color: #a66a16;
        }

        .stat-icon.collect {
          background: #faedf1;
          color: #a92d52;
        }

        .stat-icon.distributed {
          background: #edf7f0;
          color: #397453;
        }

        .stat-icon.requirements {
          background: #efeaff;
          color: #684bb0;
        }

        .stat-card span {
          display: block;
          color: #806c73;
          font-size: 11px;
          margin-bottom: 4px;
        }

        .stat-card strong {
          font-size: 22px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 14px;
        }

        .section-header h2 {
          margin: 0 0 5px;
          font-size: 19px;
        }

        .section-header p {
          margin: 0;
          color: #806c73;
          font-size: 13px;
        }

        .view-all {
          border: none;
          background: transparent;
          color: #a92d52;
          font-weight: 700;
          cursor: pointer;
        }

        .donation-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 28px;
        }

        .donation-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 14px;
          padding: 15px 17px;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .medicine-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .donation-info {
          flex: 1;
          min-width: 0;
        }

        .medicine-title {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .medicine-title h3 {
          margin: 0;
          font-size: 15px;
        }

        .medicine-title span {
          font-size: 11px;
          color: #806c73;
        }

        .donation-meta {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #806c73;
          font-size: 11px;
          margin-top: 6px;
        }

        .separator {
          margin: 0 2px;
        }

        .category-text {
          margin-top: 5px;
          color: #a92d52;
          font-size: 11px;
          font-weight: 600;
        }

        .donation-actions {
          display: flex;
          gap: 7px;
        }

        .accept-btn,
        .decline-btn {
          border: none;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .accept-btn {
          background: #a92d52;
          color: white;
        }

        .decline-btn {
          background: #f8eef0;
          color: #a92d52;
        }

        .accept-btn:disabled,
        .decline-btn:disabled {
          opacity: .6;
          cursor: default;
        }

        .empty-state {
          text-align: center;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 45px 20px;
          color: #a92d52;
        }

        .empty-state h3 {
          margin: 12px 0 5px;
          color: #4b3840;
        }

        .empty-state p {
          margin: 0;
          color: #806c73;
          font-size: 13px;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }

        .collection-card,
        .requirement-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          padding: 22px;
        }

        .card-heading {
          display: flex;
          gap: 11px;
        }

        .heading-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .card-heading h2 {
          margin: 2px 0 4px;
          font-size: 17px;
        }

        .card-heading p {
          margin: 0;
          color: #806c73;
          font-size: 12px;
          line-height: 1.5;
        }

        .collection-number,
        .requirement-summary {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin: 22px 0 18px;
        }

        .collection-number strong,
        .requirement-summary strong {
          font-size: 30px;
        }

        .collection-number span,
        .requirement-summary span {
          color: #806c73;
          font-size: 12px;
        }

        .secondary-btn,
        .primary-btn {
          width: 100%;
          border-radius: 9px;
          padding: 10px 13px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .secondary-btn {
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
        }

        .primary-btn {
          border: none;
          background: #a92d52;
          color: white;
        }

        .search-banner {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 13px;
          cursor: pointer;
        }

        .search-banner-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .search-banner h3 {
          margin: 0 0 4px;
          font-size: 15px;
        }

        .search-banner p {
          margin: 0;
          color: #806c73;
          font-size: 12px;
        }

        .search-arrow {
          margin-left: auto;
          color: #a92d52;
        }

        @media (max-width: 900px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 700px) {
          .ngo-dashboard {
            padding: 20px 14px 40px;
          }

          .dashboard-header h1 {
            font-size: 25px;
          }

          .welcome-card {
            padding: 22px;
          }

          .welcome-icon {
            width: 58px;
            height: 58px;
          }

          .donation-card {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .donation-actions {
            width: 100%;
            margin-left: 53px;
          }

          .donation-actions button {
            flex: 1;
          }

          .bottom-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 500px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            align-items: flex-start;
            gap: 10px;
          }

          .donation-meta {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </NgoLayout>
  );
};

export default NgoDashboard;