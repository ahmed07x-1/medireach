import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Package,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import VerifierLayout from "../../components/VerifierLayout";
import { API_BASE_URL } from "../../config/api";

interface Donation {
  id: number;
  medicineName: string;
  category: string;
  quantity: number;
  expiryDate: string;
  photoUrl?: string;
  location: string;
  description?: string;
  status: string;
  verificationNote?: string;
  createdAt: string;
  donorId: number;
  verifiedById?: number;
  reviewedAt?: string;
}

interface ReviewedDonationsResponse {
  donations: Donation[];
  approvedCount: number;
  rejectedCount: number;
}

type FilterType = "ALL" | "APPROVED" | "REJECTED";

const ReviewedHistory: React.FC = () => {
  const navigate = useNavigate();

  const [donations, setDonations] = useState<Donation[]>([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);

  const [activeFilter, setActiveFilter] =
    useState<FilterType>("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const formatDate = (date: string) => {
    if (!date) return "-";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date: string) => {
    if (!date) return "-";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const fetchReviewedHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/api/verifier/donations/reviewed`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load review history (${response.status})`
        );
      }

      const data: ReviewedDonationsResponse =
        await response.json();

      /*
       * IMPORTANT:
       * Backend returns an object:
       *
       * {
       *   donations: [...],
       *   approvedCount: number,
       *   rejectedCount: number
       * }
       *
       * Therefore we store data.donations,
       * not data itself.
       */

      setDonations(
        Array.isArray(data.donations)
          ? data.donations
          : []
      );

      setApprovedCount(
        typeof data.approvedCount === "number"
          ? data.approvedCount
          : 0
      );

      setRejectedCount(
        typeof data.rejectedCount === "number"
          ? data.rejectedCount
          : 0
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load review history."
      );

      setDonations([]);
      setApprovedCount(0);
      setRejectedCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewedHistory();
  }, []);

  const filteredDonations = donations.filter(
    (donation) => {
      if (activeFilter === "ALL") {
        return true;
      }

      return donation.status === activeFilter;
    }
  );

const totalReviewed = donations.length;

  return (
    <VerifierLayout>
      <div className="history-page">

        {/* HEADER */}

        <div className="history-header">

          <button
            className="back-button"
            onClick={() =>
              navigate("/verifier/dashboard")
            }
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="header-row">

            <div>
              <h1>Reviewed History</h1>

              <p>
                View donations that have already been
                reviewed.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchReviewedHistory}
              disabled={loading}
            >
              <RefreshCw
                size={15}
                className={
                  loading
                    ? "spinning"
                    : ""
                }
              />

              Refresh
            </button>

          </div>

        </div>

        {/* STAT CARDS */}

        <div className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon total-icon">
              <Clock size={21} />
            </div>

            <div>
              <strong>{totalReviewed}</strong>
              <span>Total Reviewed</span>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon approved-icon">
              <CheckCircle size={21} />
            </div>

            <div>
              <strong>{approvedCount}</strong>
              <span>Approved</span>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon rejected-icon">
              <XCircle size={21} />
            </div>

            <div>
              <strong>{rejectedCount}</strong>
              <span>Rejected</span>
            </div>

          </div>

        </div>

        {/* MAIN CARD */}

        <section className="history-card">

          {/* FILTERS */}

          <div className="filter-bar">

            <button
              className={
                activeFilter === "ALL"
                  ? "filter active"
                  : "filter"
              }
              onClick={() =>
                setActiveFilter("ALL")
              }
            >
              All
              <span>{totalReviewed}</span>
            </button>

            <button
              className={
                activeFilter === "APPROVED"
                  ? "filter active"
                  : "filter"
              }
              onClick={() =>
                setActiveFilter("APPROVED")
              }
            >
              Approved
              <span>{approvedCount}</span>
            </button>

            <button
              className={
                activeFilter === "REJECTED"
                  ? "filter active"
                  : "filter"
              }
              onClick={() =>
                setActiveFilter("REJECTED")
              }
            >
              Rejected
              <span>{rejectedCount}</span>
            </button>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="state-container">

              <RefreshCw
                size={35}
                className="loading-icon spinning"
              />

              <h3>Loading Review History...</h3>

              <p>
                Fetching reviewed donations from
                the server.
              </p>

            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="state-container error-state">

              <XCircle size={40} />

              <h3>
                Unable to load review history
              </h3>

              <p>{error}</p>

              <button
                className="retry-button"
                onClick={fetchReviewedHistory}
              >
                <RefreshCw size={15} />
                Try Again
              </button>

            </div>
          )}

          {/* EMPTY */}

          {!loading &&
            !error &&
            filteredDonations.length === 0 && (
              <div className="state-container">

                <Clock size={40} />

                <h3>
                  No reviewed donations
                </h3>

                <p>
                  {activeFilter === "ALL"
                    ? "No donations have been reviewed yet."
                    : `No ${activeFilter.toLowerCase()} donations found.`}
                </p>

              </div>
            )}

          {/* DONATION LIST */}

          {!loading &&
            !error &&
            filteredDonations.length > 0 && (
              <div className="donation-list">

                {filteredDonations.map(
                  (donation) => {

                    const isApproved =
                      donation.status ===
                      "APPROVED";

                    return (
                      <div
                        className="donation-row"
                        key={donation.id}
                      >

                        <div className="medicine-icon">
                          <Package size={20} />
                        </div>

                        <div className="medicine-info">

                          <strong>
                            {donation.medicineName}
                          </strong>

                          <span>
                            Donation #{donation.id}
                            {" • "}
                            Donor #{donation.donorId}
                          </span>

                        </div>

                        <div className="donation-details">

                          <div>
                            <span>
                              Category
                            </span>

                            <strong>
                              {donation.category ||
                                "-"}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Quantity
                            </span>

                            <strong>
                              {donation.quantity}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Expiry
                            </span>

                            <strong>
                              {formatDate(
                                donation.expiryDate
                              )}
                            </strong>
                          </div>

                        </div>

                        <div className="review-info">

                          <div
                            className={
                              isApproved
                                ? "status approved"
                                : "status rejected"
                            }
                          >
                            {isApproved ? (
                              <CheckCircle
                                size={13}
                              />
                            ) : (
                              <XCircle
                                size={13}
                              />
                            )}

                            {isApproved
                              ? "Approved"
                              : "Rejected"}
                          </div>

                          <span>
                            {formatDateTime(
                              donation.reviewedAt ||
                                donation.createdAt
                            )}
                          </span>

                        </div>

                        <div className="note">

                          <span>
                            Verification Note
                          </span>

                          <p>
                            {donation.verificationNote ||
                              "No note provided."}
                          </p>

                        </div>

                      </div>
                    );
                  }
                )}

              </div>
            )}

          {/* FOOTER */}

          {!loading && !error && (
            <div className="history-footer">
              Showing{" "}
              {filteredDonations.length} of{" "}
              {donations.length} reviewed donations
            </div>
          )}

        </section>

      </div>

      <style>{`

        .history-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 30px;
          color: #3f2931;
        }

        .history-header {
          margin-bottom: 24px;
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

        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .header-row h1 {
          margin: 0 0 5px;
          font-size: 29px;
          font-weight: 800;
        }

        .header-row p {
          margin: 0;
          color: #806d75;
          font-size: 13px;
        }

        .refresh-button {
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
          padding: 9px 13px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .refresh-button:hover {
          background: #fdf5f7;
        }

        .refresh-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .stats-grid {
          display: grid;
          grid-template-columns:
            repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 13px;
          box-shadow:
            0 7px 22px
            rgba(80, 38, 53, 0.04);
        }

        .stat-icon {
          width: 47px;
          height: 47px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .total-icon {
          background: #f2edf0;
          color: #806d75;
        }

        .approved-icon {
          background: #eaf7ef;
          color: #397653;
        }

        .rejected-icon {
          background: #fbecee;
          color: #a92d52;
        }

        .stat-card strong {
          display: block;
          font-size: 20px;
          margin-bottom: 4px;
        }

        .stat-card span {
          display: block;
          color: #927d85;
          font-size: 10px;
        }

        .history-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          overflow: hidden;
          box-shadow:
            0 7px 22px
            rgba(80, 38, 53, 0.04);
        }

        .filter-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px 22px;
          border-bottom: 1px solid #f0e7e9;
        }

        .filter {
          border: none;
          background: transparent;
          color: #806d75;
          padding: 8px 12px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .filter span {
          background: #f2edf0;
          color: #927d85;
          border-radius: 20px;
          padding: 2px 6px;
          font-size: 8px;
        }

        .filter.active {
          background: #fae9ee;
          color: #a92d52;
        }

        .filter.active span {
          background: #b52d55;
          color: white;
        }

        .donation-list {
          display: flex;
          flex-direction: column;
        }

        .donation-row {
          padding: 20px 22px;
          border-bottom: 1px solid #f0e7e9;
          display: grid;
          grid-template-columns:
            auto 1.1fr 1.5fr 0.9fr 1.2fr;
          align-items: center;
          gap: 18px;
        }

        .donation-row:last-child {
          border-bottom: none;
        }

        .medicine-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: #fae9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .medicine-info strong {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .medicine-info span {
          color: #927d85;
          font-size: 8px;
        }

        .donation-details {
          display: grid;
          grid-template-columns:
            repeat(3, 1fr);
          gap: 12px;
        }

        .donation-details span,
        .note > span {
          display: block;
          color: #97838b;
          font-size: 8px;
          margin-bottom: 4px;
        }

        .donation-details strong {
          font-size: 9px;
        }

        .review-info {
          text-align: left;
        }

        .status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .status.approved {
          background: #eaf7ef;
          color: #397653;
        }

        .status.rejected {
          background: #fbecee;
          color: #a92d52;
        }

        .review-info > span {
          display: block;
          color: #927d85;
          font-size: 8px;
        }

        .note p {
          margin: 0;
          color: #66525b;
          font-size: 9px;
          line-height: 1.45;
        }

        .history-footer {
          border-top: 1px solid #f0e7e9;
          padding: 13px 22px;
          color: #927d85;
          font-size: 8px;
        }

        .state-container {
          min-height: 270px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px;
          color: #97838b;
        }

        .state-container h3 {
          color: #3f2931;
          font-size: 14px;
          margin: 13px 0 6px;
        }

        .state-container p {
          margin: 0;
          max-width: 400px;
          color: #927d85;
          font-size: 10px;
          line-height: 1.5;
        }

        .loading-icon {
          color: #a92d52;
        }

        .error-state {
          color: #a92d52;
        }

        .error-state h3 {
          color: #3f2931;
        }

        .retry-button {
          margin-top: 15px;
          border: none;
          background: #a92d52;
          color: white;
          padding: 9px 14px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .retry-button:hover {
          background: #8f2444;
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

        @media (max-width: 1050px) {
          .donation-row {
            grid-template-columns:
              auto 1fr 1fr;
          }

          .donation-details {
            grid-column: 2 / -1;
          }

          .review-info {
            grid-column: 2;
          }

          .note {
            grid-column: 3;
          }
        }

        @media (max-width: 700px) {

          .history-page {
            padding: 22px 15px;
          }

          .header-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .filter-bar {
            overflow-x: auto;
          }

          .donation-row {
            grid-template-columns: auto 1fr;
            gap: 12px;
          }

          .donation-details,
          .review-info,
          .note {
            grid-column: 1 / -1;
          }

          .donation-details {
            grid-template-columns:
              repeat(3, 1fr);
          }

        }

      `}</style>
    </VerifierLayout>
  );
};

export default ReviewedHistory;