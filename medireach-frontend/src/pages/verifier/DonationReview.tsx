import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ScanSearch,
  User,
  MapPin,
  Package,
  CalendarDays,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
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
}

interface DonationReviewResponse {
  donation: Donation;
  verifiedCount?: number;
  rejectedCount?: number;
  approvedCount?: number;
}

const DonationReview: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [donation, setDonation] = useState<Donation | null>(null);

  const [verifiedCount, setVerifiedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [checklist, setChecklist] = useState({
    expiry: false,
    photo: false,
    quantity: false,
    duplicate: false,
  });

  const [rejectionReason, setRejectionReason] = useState("");

  const [decision, setDecision] = useState<
    "approved" | "rejected" | null
  >(null);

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

  const formatSubmitted = (date: string) => {
    if (!date) return "-";

    const created = new Date(date);

    if (Number.isNaN(created.getTime())) {
      return "-";
    }

    const now = new Date();

    const difference = now.getTime() - created.getTime();

    const minutes = Math.floor(difference / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    if (hours > 0) {
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    if (minutes > 0) {
      return `${minutes} min ago`;
    }

    return "Just now";
  };

  const isNearExpiry = (expiryDate: string) => {
    if (!expiryDate) return false;

    const expiry = new Date(expiryDate);
    const today = new Date();

    const difference = expiry.getTime() - today.getTime();

    const days = difference / (1000 * 60 * 60 * 24);

    return days >= 0 && days <= 180;
  };

  // ============================
  // FETCH DONATION
  // ============================

  const fetchDonation = async () => {
    try {
      setLoading(true);
      setError("");

      if (!id) {
        throw new Error("Donation ID is missing.");
      }

      const token = getToken();

      if (!token) {
        throw new Error("Authentication token is missing.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/verifier/donation/${id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        let message = `Failed to load donation (${response.status})`;

        try {
          const errorData = await response.json();

          if (errorData.message) {
            message = errorData.message;
          }
        } catch {
          // Ignore JSON parsing error.
        }

        throw new Error(message);
      }

      const data: DonationReviewResponse | Donation =
        await response.json();

      console.log("Donation review API response:", data);

      /*
       * Backend returns:
       *
       * {
       *   donation: {...},
       *   verifiedCount: 0,
       *   rejectedCount: 0
       * }
       *
       * So we must use data.donation.
       */

      if (
        "donation" in data &&
        data.donation
      ) {
        setDonation(data.donation);

        setVerifiedCount(
          data.verifiedCount ??
            data.approvedCount ??
            0
        );

        setRejectedCount(
          data.rejectedCount ?? 0
        );
      } else {
        /*
         * Fallback in case backend ever returns
         * the Donation object directly.
         */
        setDonation(data as Donation);

        setVerifiedCount(0);
        setRejectedCount(0);
      }
    } catch (err) {
      console.error(
        "Error loading donation:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load donation."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDonation();
    }
  }, [id]);

  // ============================
  // CHECKLIST
  // ============================

  const toggleChecklist = (
    key: keyof typeof checklist
  ) => {
    setChecklist((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const allChecksCompleted =
    checklist.expiry &&
    checklist.photo &&
    checklist.quantity &&
    checklist.duplicate;

  // ============================
  // APPROVE DONATION
  // ============================

  const handleApprove = async () => {
    if (!allChecksCompleted) {
      alert(
        "Please complete all safety checks before approving."
      );
      return;
    }

    if (!id) {
      alert("Donation ID is missing.");
      return;
    }

    try {
      setSubmitting(true);

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication token is missing."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/api/verifier/donation/${id}/approve`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            note:
              "Donation approved after completing all safety checks.",
          }),
        }
      );

      if (!response.ok) {
        let message =
          "Unable to approve donation.";

        try {
          const errorData =
            await response.json();

          if (errorData.message) {
            message = errorData.message;
          }
        } catch {
          // Ignore JSON parsing error.
        }

        throw new Error(message);
      }

      setDecision("approved");
    } catch (err) {
      console.error(
        "Error approving donation:",
        err
      );

      alert(
        err instanceof Error
          ? err.message
          : "Unable to approve donation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================
  // REJECT DONATION
  // ============================

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert(
        "Please provide a rejection reason."
      );
      return;
    }

    if (!id) {
      alert("Donation ID is missing.");
      return;
    }

    try {
      setSubmitting(true);

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication token is missing."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/api/verifier/donation/${id}/reject`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          /*
           * IMPORTANT:
           * Backend VerificationRequest uses getNote()
           * so the property must be "note", not "reason".
           */
          body: JSON.stringify({
            note: rejectionReason.trim(),
          }),
        }
      );

      if (!response.ok) {
        let message =
          "Unable to reject donation.";

        try {
          const errorData =
            await response.json();

          if (errorData.message) {
            message = errorData.message;
          }
        } catch {
          // Ignore JSON parsing error.
        }

        throw new Error(message);
      }

      setDecision("rejected");
    } catch (err) {
      console.error(
        "Error rejecting donation:",
        err
      );

      alert(
        err instanceof Error
          ? err.message
          : "Unable to reject donation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================
  // LOADING
  // ============================

  if (loading) {
    return (
      <VerifierLayout>
        <div className="loading-page">
          <div className="loading-card">
            <ScanSearch size={35} />

            <h2>Loading Donation...</h2>

            <p>
              Fetching donation details from the
              server.
            </p>
          </div>
        </div>

        <style>{`
          .loading-page {
            min-height: 80vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 30px;
          }

          .loading-card {
            background: white;
            border: 1px solid #eadfe2;
            border-radius: 16px;
            padding: 40px;
            text-align: center;
            color: #a92d52;
          }

          .loading-card h2 {
            margin: 15px 0 6px;
            color: #3f2931;
            font-size: 18px;
          }

          .loading-card p {
            margin: 0;
            color: #927d85;
            font-size: 11px;
          }
        `}</style>
      </VerifierLayout>
    );
  }

  // ============================
  // ERROR
  // ============================

  if (error || !donation) {
    return (
      <VerifierLayout>
        <div className="error-page">
          <div className="error-card">
            <AlertTriangle size={40} />

            <h2>
              Unable to Load Donation
            </h2>

            <p>
              {error ||
                "Donation could not be found."}
            </p>

            <button
              onClick={() =>
                navigate(
                  "/verifier/pending-queue"
                )
              }
            >
              <ArrowLeft size={16} />
              Back to Pending Queue
            </button>
          </div>
        </div>

        <style>{`
          .error-page {
            min-height: 80vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 30px;
          }

          .error-card {
            background: white;
            border: 1px solid #eadfe2;
            border-radius: 16px;
            padding: 40px;
            text-align: center;
            color: #a92d52;
            max-width: 450px;
          }

          .error-card h2 {
            color: #3f2931;
            font-size: 18px;
            margin: 15px 0 7px;
          }

          .error-card p {
            color: #927d85;
            font-size: 11px;
            line-height: 1.5;
          }

          .error-card button {
            border: none;
            background: #a92d52;
            color: white;
            padding: 10px 15px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            cursor: pointer;
            font-weight: 700;
          }
        `}</style>
      </VerifierLayout>
    );
  }

  // ============================
  // DECISION RESULT
  // ============================

  if (decision) {
    return (
      <VerifierLayout>
        <div className="decision-page">
          <div
            className={`decision-card ${
              decision === "approved"
                ? "approved-card"
                : "rejected-card"
            }`}
          >
            <div className="decision-icon">
              {decision === "approved" ? (
                <CheckCircle size={45} />
              ) : (
                <XCircle size={45} />
              )}
            </div>

            <h1>
              {decision === "approved"
                ? "Donation Approved"
                : "Donation Rejected"}
            </h1>

            <p>
              {decision === "approved"
                ? `Donation #${donation.id} has been approved and is now ready for matching with an NGO or clinic.`
                : `Donation #${donation.id} has been rejected and will not be sent for matching.`}
            </p>

            <button
              className="back-queue-button"
              onClick={() =>
                navigate(
                  "/verifier/pending-queue"
                )
              }
            >
              <ArrowLeft size={17} />
              Back to Pending Queue
            </button>
          </div>
        </div>

        <style>{`
          .decision-page {
            min-height: 80vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 30px;
          }

          .decision-card {
            max-width: 520px;
            width: 100%;
            background: white;
            border-radius: 18px;
            padding: 45px 35px;
            text-align: center;
            border: 1px solid #eadfe2;
            box-shadow:
              0 12px 35px
              rgba(80, 38, 53, 0.08);
          }

          .decision-icon {
            width: 75px;
            height: 75px;
            border-radius: 50%;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .approved-card .decision-icon {
            background: #eaf7ef;
            color: #397653;
          }

          .rejected-card .decision-icon {
            background: #fbecee;
            color: #a92d52;
          }

          .decision-card h1 {
            margin: 0 0 10px;
            font-size: 24px;
          }

          .decision-card p {
            margin: 0 auto 25px;
            max-width: 420px;
            color: #806d75;
            font-size: 13px;
            line-height: 1.6;
          }

          .back-queue-button {
            border: none;
            background: #a92d52;
            color: white;
            border-radius: 9px;
            padding: 11px 17px;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            font-family: inherit;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .back-queue-button:hover {
            background: #8f2444;
          }
        `}</style>
      </VerifierLayout>
    );
  }

  const nearExpiry = isNearExpiry(
    donation.expiryDate
  );

  // ============================
  // MAIN REVIEW PAGE
  // ============================

  return (
    <VerifierLayout>
      <div className="review-page">

        {/* HEADER */}
        <div className="review-header">

          <button
            className="back-button"
            onClick={() =>
              navigate(
                "/verifier/pending-queue"
              )
            }
          >
            <ArrowLeft size={17} />
            Back to Pending Queue
          </button>

          <div className="header-row">

            <div>
              <h1>Donation Review</h1>

              <p>
                Review the donation carefully before
                making your decision.
              </p>
            </div>

            <span className="donation-id">
              Donation ID #{donation.id}
            </span>

          </div>
        </div>

        {/* AI WARNING */}
        {nearExpiry && (
          <div className="ai-warning">

            <div className="warning-icon">
              <AlertTriangle size={21} />
            </div>

            <div>
              <strong>
                Flagged by AI — near-expiry date
              </strong>

              <p>
                This donation may have a shorter shelf
                life. Please verify the expiry date and
                confirm that it meets the NGO network's
                safety policy.
              </p>
            </div>

          </div>
        )}

        <div className="review-grid">

          {/* ============================
              LEFT COLUMN
          ============================ */}

          <div className="main-column">

            {/* DONATION DETAILS */}

            <section className="review-card">

              <div className="card-header">

                <div>
                  <h2>Donation Details</h2>

                  <p>
                    Submitted{" "}
                    {formatSubmitted(
                      donation.createdAt
                    )}
                  </p>
                </div>

              </div>

              <div className="details-grid">

                {/* MEDICINE */}

                <div className="detail">

                  <span>
                    <Package size={14} />
                    Medicine Name
                  </span>

                  <strong>
                    {donation.medicineName ||
                      "-"}
                  </strong>

                </div>

                {/* CATEGORY */}

                <div className="detail">

                  <span>
                    <Package size={14} />
                    Category
                  </span>

                  <strong>
                    {donation.category ||
                      "-"}
                  </strong>

                </div>

                {/* QUANTITY */}

                <div className="detail">

                  <span>
                    <Package size={14} />
                    Quantity
                  </span>

                  <strong>
                    {donation.quantity ??
                      "-"}
                  </strong>

                </div>

                {/* EXPIRY */}

                <div className="detail">

                  <span>
                    <CalendarDays size={14} />
                    Expiry
                  </span>

                  <strong
                    className={
                      nearExpiry
                        ? "expiry-warning"
                        : ""
                    }
                  >
                    {formatDate(
                      donation.expiryDate
                    )}
                  </strong>

                </div>

                {/* LOCATION */}

                <div className="detail full">

                  <span>
                    <MapPin size={14} />
                    Location
                  </span>

                  <strong>
                    {donation.location ||
                      "-"}
                  </strong>

                </div>

              </div>

              {/* DESCRIPTION */}

              {donation.description && (
                <div className="description">

                  <span>
                    Description
                  </span>

                  <p>
                    {donation.description}
                  </p>

                </div>
              )}

            </section>

            {/* ============================
                DONOR INFORMATION
            ============================ */}

            <section className="review-card">

              <div className="card-header">

                <div>
                  <h2>
                    Donor Information
                  </h2>

                  <p>
                    Donor details associated with
                    this donation
                  </p>
                </div>

              </div>

              <div className="donor-profile">

                <div className="donor-avatar">
                  <User size={21} />
                </div>

                <div className="donor-info">

                  <strong>
                    Donor #{donation.donorId}
                  </strong>

                  <span>
                    Donor account ID:{" "}
                    {donation.donorId}
                  </span>

                </div>

                <div className="reliable-badge">
                  <CheckCircle size={13} />
                  Donation submitted
                </div>

              </div>

              <div className="history-stats">

                {/* APPROVED HISTORY */}

                <div>
                  <strong>
                    {verifiedCount}
                  </strong>

                  <span>
                    Approved Donations
                  </span>
                </div>

                {/* CURRENT STATUS */}

                <div>
                  <strong>
                    {donation.status}
                  </strong>

                  <span>
                    Current Status
                  </span>
                </div>

                {/* REJECTED HISTORY */}

                <div>
                  <strong>
                    {rejectedCount}
                  </strong>

                  <span>
                    Rejected Donations
                  </span>
                </div>

              </div>

            </section>

            {/* ============================
                AI / OCR
            ============================ */}

            <section className="review-card ai-card">

              <div className="card-header">

                <div className="ai-title">

                  <div className="scan-icon">
                    <ScanSearch size={19} />
                  </div>

                  <div>
                    <h2>
                      AI / OCR Assistant
                    </h2>

                    <p>
                      Verification assistance based
                      on submitted donation information
                    </p>
                  </div>

                </div>

                <span className="ai-status">
                  AI Assistance
                </span>

              </div>

              <div className="ai-results">

                <div>
                  <span>
                    Medicine detected
                  </span>

                  <strong>
                    {donation.medicineName ||
                      "-"}
                  </strong>
                </div>

                <div>
                  <span>
                    Expiry date
                  </span>

                  <strong>
                    {formatDate(
                      donation.expiryDate
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Category detected
                  </span>

                  <strong>
                    {donation.category ||
                      "-"}
                  </strong>
                </div>

              </div>

              {nearExpiry && (
                <div className="ai-result-warning">

                  <AlertTriangle size={16} />

                  <span>
                    Expires within the six-month
                    review window. Confirm the NGO
                    network shelf-life policy.
                  </span>

                </div>
              )}

              <div className="ai-disclaimer">
                AI only assists with verification. The
                final decision always belongs to the
                human verifier.
              </div>

            </section>

          </div>

          {/* ============================
              RIGHT COLUMN
          ============================ */}

          <aside className="side-column">

            {/* SAFETY CHECKLIST */}

            <section className="review-card checklist-card">

              <div className="card-header">

                <div>
                  <h2>
                    Safety Checklist
                  </h2>

                  <p>
                    Complete every check before
                    approval
                  </p>
                </div>

              </div>

              <div className="check-list">

                {/* EXPIRY */}

                <label className="check-item">

                  <input
                    type="checkbox"
                    checked={
                      checklist.expiry
                    }
                    onChange={() =>
                      toggleChecklist(
                        "expiry"
                      )
                    }
                  />

                  <div>
                    <strong>
                      Expiry within safe window
                    </strong>

                    <span>
                      Medicine is not expired and
                      has sufficient remaining shelf
                      life.
                    </span>
                  </div>

                </label>

                {/* PHOTO */}

                <label className="check-item">

                  <input
                    type="checkbox"
                    checked={
                      checklist.photo
                    }
                    onChange={() =>
                      toggleChecklist(
                        "photo"
                      )
                    }
                  />

                  <div>
                    <strong>
                      Photo matches medicine name
                    </strong>

                    <span>
                      Uploaded photo matches the
                      submitted medicine.
                    </span>
                  </div>

                </label>

                {/* QUANTITY */}

                <label className="check-item">

                  <input
                    type="checkbox"
                    checked={
                      checklist.quantity
                    }
                    onChange={() =>
                      toggleChecklist(
                        "quantity"
                      )
                    }
                  />

                  <div>
                    <strong>
                      Quantity looks reasonable
                    </strong>

                    <span>
                      Quantity appears appropriate
                      and consistent with the
                      submission.
                    </span>
                  </div>

                </label>

                {/* DUPLICATE */}

                <label className="check-item">

                  <input
                    type="checkbox"
                    checked={
                      checklist.duplicate
                    }
                    onChange={() =>
                      toggleChecklist(
                        "duplicate"
                      )
                    }
                  />

                  <div>
                    <strong>
                      No duplicate flag
                    </strong>

                    <span>
                      Donation does not appear to
                      be a duplicate submission.
                    </span>
                  </div>

                </label>

              </div>

              <div
                className={`check-status ${
                  allChecksCompleted
                    ? "complete"
                    : ""
                }`}
              >

                {allChecksCompleted ? (
                  <>
                    <CheckCircle size={15} />
                    All safety checks completed
                  </>
                ) : (
                  <>
                    <AlertTriangle size={15} />
                    Complete all checks to approve
                  </>
                )}

              </div>

            </section>

            {/* VERIFICATION DECISION */}

            <section className="review-card decision-section">

              <h2>
                Verification Decision
              </h2>

              <p>
                If rejecting this donation, provide a
                reason below.
              </p>

              <textarea
                placeholder="Enter rejection reason..."
                value={rejectionReason}
                onChange={(event) =>
                  setRejectionReason(
                    event.target.value
                  )
                }
              />

              {/* APPROVE */}

              <button
                className="approve-button"
                onClick={handleApprove}
                disabled={
                  !allChecksCompleted ||
                  submitting
                }
              >
                <CheckCircle size={17} />

                {submitting
                  ? "Processing..."
                  : "Approve & Send to Matching"}
              </button>

              {/* REJECT */}

              <button
                className="reject-button"
                onClick={handleReject}
                disabled={submitting}
              >
                <XCircle size={17} />

                {submitting
                  ? "Processing..."
                  : "Reject Donation"}
              </button>

            </section>

          </aside>

        </div>
      </div>

      {/* ============================
          STYLES
      ============================ */}

      <style>{`

        .review-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 30px;
          color: #3f2931;
        }

        .review-header {
          margin-bottom: 20px;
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
          align-items: center;
          justify-content: space-between;
          gap: 15px;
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

        .donation-id {
          background: #f7f0f2;
          color: #755f68;
          padding: 8px 11px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .ai-warning {
          background: #fff9ec;
          border: 1px solid #f0dfb4;
          border-radius: 13px;
          padding: 15px 17px;
          display: flex;
          align-items: flex-start;
          gap: 11px;
          margin-bottom: 20px;
        }

        .warning-icon {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          background: #fff0c9;
          color: #a8751d;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ai-warning strong {
          display: block;
          color: #765d2b;
          font-size: 11px;
          margin-bottom: 4px;
        }

        .ai-warning p {
          margin: 0;
          color: #8d7959;
          font-size: 10px;
          line-height: 1.5;
        }

        .review-grid {
          display: grid;
          grid-template-columns: 1.55fr 0.85fr;
          gap: 20px;
          align-items: start;
        }

        .main-column,
        .side-column {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .review-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          overflow: hidden;
          box-shadow:
            0 7px 22px
            rgba(80, 38, 53, 0.04);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 18px 19px;
          border-bottom: 1px solid #f0e7e9;
        }

        .card-header h2,
        .decision-section h2 {
          margin: 0 0 4px;
          font-size: 15px;
        }

        .card-header p {
          margin: 0;
          color: #927d85;
          font-size: 10px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
        }

        .detail {
          padding: 15px 19px;
          border-bottom: 1px solid #f1e9eb;
        }

        .detail:nth-child(odd) {
          border-right: 1px solid #f1e9eb;
        }

        .detail.full {
          grid-column: 1 / -1;
          border-right: none;
        }

        .detail span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #97838b;
          font-size: 9px;
          margin-bottom: 5px;
        }

        .detail strong {
          font-size: 11px;
        }

        .expiry-warning {
          color: #a8751d;
        }

        .description {
          padding: 16px 19px;
        }

        .description > span {
          color: #97838b;
          font-size: 9px;
        }

        .description p {
          margin: 6px 0 0;
          color: #66525b;
          font-size: 11px;
          line-height: 1.6;
        }

        .donor-profile {
          padding: 16px 19px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .donor-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #fae9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .donor-info {
          flex: 1;
        }

        .donor-info strong {
          display: block;
          font-size: 12px;
        }

        .donor-info span {
          display: block;
          color: #927d85;
          font-size: 9px;
          margin-top: 3px;
        }

        .reliable-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          background: #eaf7ef;
          color: #397653;
          padding: 6px 8px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 700;
        }

        .history-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-top: 1px solid #f0e7e9;
        }

        .history-stats div {
          text-align: center;
          padding: 13px;
          border-right: 1px solid #f0e7e9;
        }

        .history-stats div:last-child {
          border-right: none;
        }

        .history-stats strong {
          display: block;
          font-size: 13px;
          margin-bottom: 3px;
          word-break: break-word;
        }

        .history-stats span {
          color: #927d85;
          font-size: 8px;
        }

        .ai-title {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .scan-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #eeeafb;
          color: #6b5b9c;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ai-status {
          background: #f0ebfa;
          color: #6b5b9c;
          border-radius: 15px;
          padding: 5px 8px;
          font-size: 8px;
          font-weight: 700;
        }

        .ai-results {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
        }

        .ai-results > div {
          padding: 15px 17px;
          border-right: 1px solid #f0e7e9;
        }

        .ai-results > div:last-child {
          border-right: none;
        }

        .ai-results span {
          display: block;
          color: #97838b;
          font-size: 8px;
          margin-bottom: 5px;
        }

        .ai-results strong {
          font-size: 10px;
        }

        .ai-result-warning {
          margin: 0 17px 13px;
          padding: 9px 10px;
          background: #fff9ec;
          color: #8d6c2d;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 9px;
        }

        .ai-disclaimer {
          border-top: 1px solid #f0e7e9;
          padding: 11px 17px;
          color: #927d85;
          font-size: 8px;
          line-height: 1.5;
        }

        .check-list {
          padding: 3px 17px;
        }

        .check-item {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 13px 0;
          border-bottom: 1px solid #f1e9eb;
          cursor: pointer;
        }

        .check-item:last-child {
          border-bottom: none;
        }

        .check-item input {
          width: 16px;
          height: 16px;
          margin-top: 1px;
          accent-color: #a92d52;
          cursor: pointer;
          flex-shrink: 0;
        }

        .check-item strong {
          display: block;
          font-size: 10px;
          margin-bottom: 3px;
        }

        .check-item span {
          display: block;
          color: #927d85;
          font-size: 8px;
          line-height: 1.5;
        }

        .check-status {
          border-top: 1px solid #f0e7e9;
          padding: 11px 17px;
          background: #fff9ec;
          color: #967331;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 8px;
          font-weight: 700;
        }

        .check-status.complete {
          background: #eaf7ef;
          color: #397653;
        }

        .decision-section {
          padding: 18px;
        }

        .decision-section > p {
          color: #927d85;
          font-size: 9px;
          margin: 0 0 11px;
          line-height: 1.5;
        }

        .decision-section textarea {
          width: 100%;
          min-height: 75px;
          resize: vertical;
          border: 1px solid #ddd0d5;
          border-radius: 8px;
          padding: 9px;
          outline: none;
          font-family: inherit;
          font-size: 10px;
          color: #3f2931;
          margin-bottom: 10px;
          box-sizing: border-box;
        }

        .decision-section textarea:focus {
          border-color: #a92d52;
        }

        .decision-section textarea::placeholder {
          color: #a39299;
        }

        .approve-button,
        .reject-button {
          width: 100%;
          border: none;
          border-radius: 8px;
          padding: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 750;
          cursor: pointer;
        }

        .approve-button {
          background: #39805a;
          color: white;
          margin-bottom: 7px;
        }

        .approve-button:hover:not(:disabled) {
          background: #2e6d4b;
        }

        .approve-button:disabled,
        .reject-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .reject-button {
          background: #fbecee;
          color: #a92d52;
        }

        .reject-button:hover:not(:disabled) {
          background: #f7dfe5;
        }

        @media (max-width: 1050px) {
          .review-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {

          .review-page {
            padding: 22px 15px;
          }

          .header-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .detail:nth-child(odd) {
            border-right: none;
          }

          .detail.full {
            grid-column: auto;
          }

          .ai-results {
            grid-template-columns: 1fr;
          }

          .ai-results > div {
            border-right: none;
            border-bottom: 1px solid #f0e7e9;
          }

          .ai-results > div:last-child {
            border-bottom: none;
          }

          .donor-profile {
            flex-wrap: wrap;
          }

          .reliable-badge {
            margin-left: 50px;
          }

        }

      `}</style>
    </VerifierLayout>
  );
};

export default DonationReview;