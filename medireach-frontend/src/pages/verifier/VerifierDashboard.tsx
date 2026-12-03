import React, { useEffect, useState } from "react";
import {
  Bell,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import VerifierLayout from "../../components/VerifierLayout";
import { API_BASE_URL } from "../../config/api";

interface DashboardStats {
  pendingCount: number;
  approvedToday: number;
  rejectedToday: number;
  totalReviewed: number;
  avgReviewTimeMinutes: number;
}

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
}

// Greeting based on the viewer's local time
function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "GOOD MORNING";
  if (hour >= 12 && hour < 17) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

const VerifierDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats>({
    pendingCount: 0,
    approvedToday: 0,
    rejectedToday: 0,
    totalReviewed: 0,
    avgReviewTimeMinutes: 0,
  });

  const [pendingDonations, setPendingDonations] = useState<Donation[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // GET TOKEN
  // =====================================================

  const getToken = () => {
    return localStorage.getItem("token");
  };


  // =====================================================
  // FETCH VERIFIER DASHBOARD
  // =====================================================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Login session expired. Please login again.");
      }


      // -------------------------------------------------
      // Dashboard statistics
      // -------------------------------------------------

      const statsResponse = await fetch(
        `${API_BASE_URL}/api/verifier/dashboard`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );


      if (!statsResponse.ok) {
        throw new Error(
          `Failed to load dashboard statistics (${statsResponse.status})`
        );
      }


      const statsData: DashboardStats =
        await statsResponse.json();


      setStats(statsData);


      // -------------------------------------------------
      // Pending donations
      // -------------------------------------------------

      const pendingResponse = await fetch(
        `${API_BASE_URL}/api/verifier/donations/pending`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );


      if (!pendingResponse.ok) {
        throw new Error(
          `Failed to load pending donations (${pendingResponse.status})`
        );
      }


      const pendingData: Donation[] =
        await pendingResponse.json();


      setPendingDonations(pendingData);

    } catch (err) {
      console.error("Verifier dashboard error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load verifier dashboard."
      );

    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  useEffect(() => {
    fetchDashboard();
  }, []);


  // =====================================================
  // FORMAT SUBMITTED TIME
  // =====================================================

  const getSubmittedTime = (createdAt: string) => {
    if (!createdAt) {
      return "Recently";
    }

    const created = new Date(createdAt);
    const now = new Date();

    const difference =
      now.getTime() - created.getTime();

    const hours = Math.floor(
      difference / (1000 * 60 * 60)
    );

    const days = Math.floor(hours / 24);


    if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    if (hours > 0) {
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    return "Recently";
  };


  // =====================================================
  // CHECK NEAR EXPIRY
  // =====================================================

  const isNearExpiry = (expiryDate: string) => {
    if (!expiryDate) {
      return false;
    }

    const expiry = new Date(expiryDate);
    const today = new Date();

    const difference =
      expiry.getTime() - today.getTime();

    const daysRemaining =
      difference / (1000 * 60 * 60 * 24);

    return daysRemaining <= 30 && daysRemaining >= 0;
  };


  return (
    <VerifierLayout>

      <div className="verifier-dashboard">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="dashboard-header">

          <div>
            <h1>Verifier Dashboard</h1>

            <p>
              Review medicine donations and help keep
              MediReach safe.
            </p>
          </div>


          <button
            className="notification-button"
            onClick={() =>
              navigate("/verifier/pending-queue")
            }
          >
            <Bell size={19} />
          </button>

        </div>


        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="error-message">
            {error}

            <button
              onClick={fetchDashboard}
            >
              Retry
            </button>
          </div>
        )}


        {/* =====================================================
            WELCOME CARD
        ===================================================== */}

        <section className="welcome-card">

          <div className="welcome-icon">
            <ShieldCheck size={27} />
          </div>


          <div className="welcome-content">

            <span>{getGreeting()}</span>

            <h2>
              Welcome back, Verifier
            </h2>

            <p>
              You have{" "}
              <strong>
                {loading
                  ? "..."
                  : stats.pendingCount}
              </strong>{" "}
              donations waiting for review today.
            </p>

          </div>


          <button
            className="review-button"
            onClick={() =>
              navigate("/verifier/pending-queue")
            }
          >
            Review Queue

            <ArrowRight size={17} />
          </button>

        </section>


        {/* =====================================================
            STATS
        ===================================================== */}

        <div className="stats-grid">


          {/* PENDING */}

          <div className="stat-card">

            <div className="stat-icon pending">
              <Clock size={21} />
            </div>

            <div>

              <span>
                Pending Review
              </span>

              <strong>
                {loading
                  ? "..."
                  : stats.pendingCount}
              </strong>

            </div>

          </div>


          {/* APPROVED */}

          <div className="stat-card">

            <div className="stat-icon approved">
              <CheckCircle size={21} />
            </div>

            <div>

              <span>
                Approved Today
              </span>

              <strong>
                {loading
                  ? "..."
                  : stats.approvedToday}
              </strong>

            </div>

          </div>


          {/* REJECTED */}

          <div className="stat-card">

            <div className="stat-icon rejected">
              <XCircle size={21} />
            </div>

            <div>

              <span>
                Rejected Today
              </span>

              <strong>
                {loading
                  ? "..."
                  : stats.rejectedToday}
              </strong>

            </div>

          </div>


          {/* TOTAL REVIEWED */}

          <div className="stat-card">

            <div className="stat-icon reviewed">
              <ClipboardCheck size={21} />
            </div>

            <div>

              <span>
                Total Reviewed
              </span>

              <strong>
                {loading
                  ? "..."
                  : stats.totalReviewed}
              </strong>

            </div>

          </div>

        </div>


        {/* =====================================================
            MAIN GRID
        ===================================================== */}

        <div className="content-grid">


          {/* =====================================================
              PENDING QUEUE
          ===================================================== */}

          <section className="queue-card">

            <div className="section-header">

              <div>

                <h2>
                  Pending Queue
                </h2>

                <p>
                  Donations waiting for your decision
                </p>

              </div>


              <button
                className="view-all"
                onClick={() =>
                  navigate("/verifier/pending-queue")
                }
              >
                View all

                <ArrowRight size={15} />
              </button>

            </div>


            <div className="donation-list">

              {loading ? (

                <div className="empty-message">
                  Loading pending donations...
                </div>

              ) : pendingDonations.length === 0 ? (

                <div className="empty-message">
                  No donations are currently waiting for review.
                </div>

              ) : (

                pendingDonations
                  .slice(0, 4)
                  .map((donation) => (

                    <div
                      className="donation-row"
                      key={donation.id}
                    >

                      <div className="medicine-icon">
                        <ClipboardCheck size={18} />
                      </div>


                      <div className="medicine-info">

                        <div className="medicine-name">

                          <strong>
                            {donation.medicineName}
                          </strong>


                          {isNearExpiry(
                            donation.expiryDate
                          ) && (

                            <span className="flag">

                              <AlertTriangle
                                size={11}
                              />

                              Near Expiry

                            </span>

                          )}

                        </div>


                        <span>
                          {donation.quantity}{" "}
                          {donation.quantity === 1
                            ? "unit"
                            : "units"}{" "}
                          · Donor #{donation.donorId}
                        </span>

                      </div>


                      <div className="submitted">

                        <span>
                          Submitted
                        </span>

                        <strong>
                          {getSubmittedTime(
                            donation.createdAt
                          )}
                        </strong>

                      </div>


                      <button
                        className="review-small"
                        onClick={() =>
                          navigate(
                            `/verifier/donation/${donation.id}`
                          )
                        }
                      >
                        Review
                      </button>

                    </div>

                  ))

              )}

            </div>

          </section>


          {/* =====================================================
              REVIEW PERFORMANCE
          ===================================================== */}

          <section className="performance-card">

            <div className="section-header">

              <div>

                <h2>
                  Today's Overview
                </h2>

                <p>
                  Your verification activity
                </p>

              </div>

            </div>


            <div className="performance-main">

              <div className="performance-circle">

                <strong>
                  {loading
                    ? "..."
                    : stats.avgReviewTimeMinutes.toFixed(1)}
                </strong>

                <span>
                  min
                </span>

              </div>


              <div>

                <strong className="performance-title">
                  Average Review Time
                </strong>

                <p>
                  Keep up the great work.
                  Fast reviews help medicines
                  reach people sooner.
                </p>

              </div>

            </div>


            <div className="performance-stats">

              <div>

                <span>
                  Approved
                </span>

                <strong>
                  {loading
                    ? "..."
                    : stats.approvedToday}
                </strong>

              </div>


              <div>

                <span>
                  Rejected
                </span>

                <strong>
                  {loading
                    ? "..."
                    : stats.rejectedToday}
                </strong>

              </div>


              <div>

                <span>
                  Pending
                </span>

                <strong>
                  {loading
                    ? "..."
                    : stats.pendingCount}
                </strong>

              </div>

            </div>

          </section>

        </div>


        {/* =====================================================
            AI NOTICE
        ===================================================== */}

        <section className="ai-notice">

          <div className="ai-icon">
            <AlertTriangle size={20} />
          </div>


          <div>

            <strong>
              Safety Review
            </strong>

            <p>
              Please carefully check medicine expiry
              dates and donation details before approving.
            </p>

          </div>


          <button
            onClick={() =>
              navigate("/verifier/pending-queue")
            }
          >
            Review Queue

            <ArrowRight size={15} />
          </button>

        </section>


      </div>


      <style>{`

        .verifier-dashboard {
          max-width: 1250px;
          margin: 0 auto;
          padding: 30px;
          color: #3f2931;
        }

        .dashboard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
        }

        .dashboard-header h1 {
          margin: 0 0 6px;
          font-size: 29px;
          font-weight: 800;
        }

        .dashboard-header p {
          margin: 0;
          color: #806d75;
          font-size: 14px;
        }

        .notification-button {
          width: 42px;
          height: 42px;
          border: 1px solid #eadfe2;
          background: white;
          border-radius: 10px;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .notification-button:hover {
          background: #faedf1;
        }

        .error-message {
          background: #fbecee;
          border: 1px solid #e8b9c5;
          color: #a92d52;
          padding: 12px 15px;
          border-radius: 10px;
          margin-bottom: 18px;
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .error-message button {
          border: none;
          background: #a92d52;
          color: white;
          border-radius: 7px;
          padding: 6px 12px;
          cursor: pointer;
          font-family: inherit;
          font-size: 10px;
          font-weight: 700;
        }

        .welcome-card {
          background: linear-gradient(
            135deg,
            #a92d52,
            #8f2444
          );
          border-radius: 18px;
          padding: 25px;
          color: white;
          display: flex;
          align-items: center;
          gap: 17px;
          margin-bottom: 22px;
          box-shadow:
            0 12px 28px rgba(169, 45, 82, 0.18);
        }

        .welcome-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: rgba(255,255,255,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .welcome-content {
          flex: 1;
        }

        .welcome-content > span {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
          opacity: 0.75;
        }

        .welcome-content h2 {
          margin: 5px 0 5px;
          font-size: 21px;
        }

        .welcome-content p {
          margin: 0;
          font-size: 13px;
          opacity: 0.9;
        }

        .review-button {
          border: none;
          background: white;
          color: #a92d52;
          border-radius: 9px;
          padding: 10px 15px;
          display: flex;
          align-items: center;
          gap: 7px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
        }

        .review-button:hover {
          background: #fff5f7;
        }

        .stats-grid {
          display: grid;
          grid-template-columns:
            repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 22px;
        }

        .stat-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 14px;
          padding: 17px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-icon.pending {
          background: #fff4dc;
          color: #a8751d;
        }

        .stat-icon.approved {
          background: #eaf7ef;
          color: #397653;
        }

        .stat-icon.rejected {
          background: #fbecee;
          color: #a92d52;
        }

        .stat-icon.reviewed {
          background: #eeeafb;
          color: #6b5b9c;
        }

        .stat-card span {
          display: block;
          color: #88747d;
          font-size: 10px;
          margin-bottom: 4px;
        }

        .stat-card strong {
          font-size: 22px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: 1.65fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .queue-card,
        .performance-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          overflow: hidden;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 19px 20px;
          border-bottom: 1px solid #f0e7e9;
        }

        .section-header h2 {
          margin: 0 0 4px;
          font-size: 16px;
        }

        .section-header p {
          margin: 0;
          color: #927e86;
          font-size: 11px;
        }

        .view-all {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 5px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .donation-row {
          display: grid;
          grid-template-columns:
            38px 1fr 90px 68px;
          gap: 11px;
          align-items: center;
          padding: 14px 20px;
          border-bottom: 1px solid #f4edef;
        }

        .donation-row:last-child {
          border-bottom: none;
        }

        .medicine-icon {
          width: 38px;
          height: 38px;
          background: #faedf1;
          color: #a92d52;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .medicine-name {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 3px;
        }

        .medicine-info strong {
          font-size: 12px;
        }

        .medicine-info > span {
          color: #88757d;
          font-size: 10px;
        }

        .flag {
          display: flex;
          align-items: center;
          gap: 3px;
          background: #fff4dc;
          color: #a8751d;
          border-radius: 20px;
          padding: 3px 6px;
          font-size: 8px;
          font-weight: 750;
        }

        .submitted {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .submitted span {
          color: #a08d94;
          font-size: 9px;
        }

        .submitted strong {
          font-size: 10px;
        }

        .review-small {
          border: 1px solid #ead0d8;
          background: #fff7f9;
          color: #a92d52;
          border-radius: 7px;
          padding: 7px 8px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 750;
          cursor: pointer;
        }

        .review-small:hover {
          background: #fae9ee;
        }

        .empty-message {
          padding: 35px 20px;
          text-align: center;
          color: #927e86;
          font-size: 12px;
        }

        .performance-main {
          padding: 25px 20px;
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .performance-circle {
          width: 85px;
          height: 85px;
          border-radius: 50%;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .performance-circle strong {
          font-size: 23px;
        }

        .performance-circle span {
          font-size: 9px;
          color: #8e747e;
        }

        .performance-title {
          font-size: 12px;
        }

        .performance-main p {
          color: #89757d;
          font-size: 10px;
          line-height: 1.5;
          margin: 5px 0 0;
        }

        .performance-stats {
          display: grid;
          grid-template-columns:
            repeat(3, 1fr);
          border-top: 1px solid #f0e7e9;
        }

        .performance-stats div {
          padding: 15px;
          text-align: center;
          border-right: 1px solid #f0e7e9;
        }

        .performance-stats div:last-child {
          border-right: none;
        }

        .performance-stats span {
          display: block;
          color: #927e86;
          font-size: 9px;
          margin-bottom: 4px;
        }

        .performance-stats strong {
          font-size: 17px;
        }

        .ai-notice {
          background: #fff9ec;
          border: 1px solid #f0dfb4;
          border-radius: 14px;
          padding: 15px 18px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ai-icon {
          width: 38px;
          height: 38px;
          border-radius: 9px;
          background: #fff0c9;
          color: #a8751d;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ai-notice div:nth-child(2) {
          flex: 1;
        }

        .ai-notice strong {
          font-size: 12px;
        }

        .ai-notice p {
          margin: 3px 0 0;
          color: #8d7959;
          font-size: 10px;
        }

        .ai-notice button {
          border: none;
          background: transparent;
          color: #9b6e18;
          display: flex;
          align-items: center;
          gap: 5px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        @media (max-width: 1050px) {

          .stats-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 700px) {

          .verifier-dashboard {
            padding: 20px 15px;
          }

          .dashboard-header h1 {
            font-size: 24px;
          }

          .welcome-card {
            flex-wrap: wrap;
          }

          .review-button {
            width: 100%;
            justify-content: center;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .donation-row {
            grid-template-columns:
              38px 1fr 68px;
          }

          .submitted {
            display: none;
          }

          .ai-notice {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .ai-notice button {
            margin-left: 50px;
          }

        }

        @media (max-width: 450px) {

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .donation-row {
            grid-template-columns:
              38px 1fr;
          }

          .review-small {
            grid-column: 2;
            justify-self: start;
          }

        }

      `}</style>

    </VerifierLayout>
  );
};

export default VerifierDashboard;