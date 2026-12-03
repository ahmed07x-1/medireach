import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  PackageCheck,
  Truck,
  Heart,
  MapPin,
  CalendarDays,
  Building2,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import DonorLayout from "../../components/DonorLayout";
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

function DonationDetails() {
  const navigate = useNavigate();

  const { id } = useParams();

  const [donation, setDonation] =
    useState<Donation | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =========================
     FETCH DONATION
  ========================= */

  useEffect(() => {
    const fetchDonation = async () => {
      setLoading(true);
      setError("");

      if (!id) {
        setError(
          "Donation ID is missing."
        );
        setLoading(false);
        return;
      }

      try {
        const token =
          localStorage.getItem("token");

        const response = await fetch(
          `${API_BASE_URL}/api/donations/${id}`,
          {
            method: "GET",

            headers: {
              "Content-Type":
                "application/json",

              ...(token
                ? {
                    Authorization:
                      `Bearer ${token}`,
                  }
                : {}),
            },
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Failed to load donation."
          );
        }

        setDonation(data);

      } catch (error) {
        console.error(
          "Error fetching donation:",
          error
        );

        if (
          error instanceof Error
        ) {
          setError(error.message);
        } else {
          setError(
            "Unable to load donation details."
          );
        }

      } finally {
        setLoading(false);
      }
    };

    fetchDonation();
  }, [id]);

  /* =========================
     FORMAT EXPIRY
  ========================= */

  const formatExpiry = (
    expiryDate: string
  ) => {
    if (!expiryDate) {
      return "-";
    }

    return new Date(
      expiryDate
    ).toLocaleDateString(
      "en-US",
      {
        month: "short",
        year: "numeric",
      }
    );
  };

  /* =========================
     FORMAT DATE
  ========================= */

  const formatDateTime = (
    dateString: string
  ) => {
    if (!dateString) {
      return "-";
    }

    return new Date(
      dateString
    ).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  /* =========================
     DISPLAY STATUS
  ========================= */

  const getDisplayStatus = (
    status: string
  ) => {
    switch (status) {
      case "PENDING_VERIFICATION":
        return "Pending Verification";

      case "APPROVED":
        return "Verified";

      case "REJECTED":
        return "Rejected";

      case "ACCEPTED":
        return "Accepted by NGO";

      case "COLLECTED":
        return "Collected";

      case "DISTRIBUTED":
        return "Distributed";

      default:
        return status;
    }
  };

  /* =========================
     TIMELINE STATUS
  ========================= */

  const getTimelineStatus = (
    step: string
  ): "completed" | "current" | "upcoming" => {
    if (!donation) {
      return "upcoming";
    }

    const status =
      donation.status;

    const order = [
      "PENDING_VERIFICATION",
      "APPROVED",
      "ACCEPTED",
      "COLLECTED",
      "DISTRIBUTED",
    ];

    if (status === "REJECTED") {
      if (
        step ===
          "Donation Created" ||
        step ===
          "Pending Verification"
      ) {
        return "completed";
      }

      if (step === "Rejected") {
        return "current";
      }

      return "upcoming";
    }

    const currentIndex =
      order.indexOf(status);

    if (step === "Donation Created") {
      return "completed";
    }

    if (
      step ===
      "Pending Verification"
    ) {
      if (
        currentIndex >= 0
      ) {
        return "completed";
      }

      return "current";
    }

    if (step === "Verified") {
      if (
        currentIndex >= 1
      ) {
        return "completed";
      }

      return "upcoming";
    }

    if (step === "NGO Accepted") {
      if (
        currentIndex >= 2
      ) {
        return "completed";
      }

      return "upcoming";
    }

    if (step === "Collected") {
      if (
        currentIndex >= 3
      ) {
        return "completed";
      }

      return "upcoming";
    }

    if (step === "Distributed") {
      if (
        currentIndex >= 4
      ) {
        return "completed";
      }

      return "upcoming";
    }

    return "upcoming";
  };

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <DonorLayout>

        <div className="loading-state">

          <div className="loading-spinner" />

          <h2>
            Loading donation...
          </h2>

          <p>
            Fetching your donation
            details from MediReach.
          </p>

        </div>

        <style>{`

          .loading-state {
            text-align: center;
            padding: 100px 20px;
          }

          .loading-spinner {
            width: 36px;
            height: 36px;

            margin: 0 auto 18px;

            border: 3px solid #f0e2e6;
            border-top-color: #a51f48;

            border-radius: 50%;

            animation:
              spin 0.8s linear infinite;
          }

          .loading-state h2 {
            margin: 0 0 6px;

            color: #3b252e;

            font-size: 18px;
          }

          .loading-state p {
            margin: 0;

            color: #9a858d;

            font-size: 12px;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

        `}</style>

      </DonorLayout>
    );
  }

  /* =========================
     ERROR
  ========================= */

  if (error || !donation) {
    return (
      <DonorLayout>

        <div className="error-state">

          <div className="error-icon">
            !
          </div>

          <h2>
            Donation not found
          </h2>

          <p>
            {error ||
              "Unable to find this donation."}
          </p>

          <button
            onClick={() =>
              navigate(
                "/donor/donations"
              )
            }
          >
            <ArrowLeft size={15} />
            Back to My Donations
          </button>

        </div>

        <style>{`

          .error-state {
            text-align: center;
            padding: 80px 20px;
          }

          .error-icon {
            width: 45px;
            height: 45px;

            margin: 0 auto 15px;

            border-radius: 12px;

            background: #f7e5e5;
            color: #a34a4a;

            display: flex;
            align-items: center;
            justify-content: center;

            font-size: 22px;
            font-weight: 800;
          }

          .error-state h2 {
            margin: 0 0 7px;

            color: #3b252e;

            font-size: 18px;
          }

          .error-state p {
            margin: 0 auto 18px;

            max-width: 450px;

            color: #9a858d;

            font-size: 12px;
          }

          .error-state button {
            display: inline-flex;
            align-items: center;
            gap: 7px;

            border: none;

            background: #a51f48;
            color: white;

            padding: 11px 17px;

            border-radius: 22px;

            font-size: 12px;
            font-weight: 700;

            cursor: pointer;
          }

        `}</style>

      </DonorLayout>
    );
  }

  const displayStatus =
    getDisplayStatus(
      donation.status
    );

  return (
    <DonorLayout>

      {/* =========================
          BACK BUTTON
      ========================= */}

      <button
        className="back-button"
        onClick={() =>
          navigate(
            "/donor/donations"
          )
        }
      >
        <ArrowLeft size={16} />
        Back to My Donations
      </button>


      {/* =========================
          HEADER
      ========================= */}

      <section className="details-header">

        <div>

          <p className="eyebrow">
            DONATION #{donation.id}
          </p>

          <h1>
            {donation.medicineName}
          </h1>

          <p className="header-subtitle">
            {donation.quantity}{" "}
            {donation.quantity === 1
              ? "unit"
              : "units"}
            {" · "}
            Submitted{" "}
            {formatDateTime(
              donation.createdAt
            )}
          </p>

        </div>


        <div className="current-status">

          <CheckCircle2 size={16} />

          {displayStatus}

        </div>

      </section>


      {/* =========================
          MAIN CONTENT
      ========================= */}

      <section className="details-grid">


        {/* =========================
            TRACKING CARD
        ========================= */}

        <div className="tracking-card">

          <div className="card-header">

            <div>

              <h2>
                Donation Tracking
              </h2>

              <p>
                Follow your medicine donation
                through every stage.
              </p>

            </div>

          </div>


          <div className="timeline">


            {/* CREATED */}

            <TimelineItem
              icon={
                <Heart size={17} />
              }
              title="Donation Created"
              description="Your medicine donation was submitted successfully."
              date={formatDateTime(
                donation.createdAt
              )}
              status="completed"
            />


            {/* VERIFICATION */}

            <TimelineItem
              icon={
                <Clock3 size={17} />
              }
              title="Pending Verification"
              description={
                donation.status ===
                "PENDING_VERIFICATION"
                  ? "Your donation is waiting for verification."
                  : "Your donation was sent for verification."
              }
              date={
                donation.status ===
                "PENDING_VERIFICATION"
                  ? "Currently waiting"
                  : "Completed"
              }
              status={getTimelineStatus(
                "Pending Verification"
              )}
            />


            {/* VERIFIED */}

            <TimelineItem
              icon={
                <CheckCircle2 size={17} />
              }
              title="Verified"
              description={
                donation.status ===
                "APPROVED"
                  ? "The medicine details and expiry date were verified."
                  : donation.status ===
                    "REJECTED"
                    ? donation.verificationNote ||
                      "The donation was rejected during verification."
                    : "The medicine details will be checked by a verifier."
              }
              date={
                donation.status ===
                "APPROVED"
                  ? "Verification completed"
                  : donation.status ===
                    "REJECTED"
                    ? "Verification rejected"
                    : "Waiting for verification"
              }
              status={getTimelineStatus(
                "Verified"
              )}
            />


            {/* NGO ACCEPTED */}

            <TimelineItem
              icon={
                <Building2 size={17} />
              }
              title="NGO Accepted"
              description={
                donation.status ===
                  "ACCEPTED" ||
                donation.status ===
                  "COLLECTED" ||
                donation.status ===
                  "DISTRIBUTED"
                  ? "An NGO/Clinic has accepted your donation."
                  : "Waiting for an NGO/Clinic to accept the donation."
              }
              date={
                donation.status ===
                  "ACCEPTED" ||
                donation.status ===
                  "COLLECTED" ||
                donation.status ===
                  "DISTRIBUTED"
                  ? "Accepted"
                  : "Waiting for acceptance"
              }
              status={getTimelineStatus(
                "NGO Accepted"
              )}
            />


            {/* COLLECTED */}

            <TimelineItem
              icon={
                <Truck size={17} />
              }
              title="Collected"
              description={
                donation.status ===
                  "COLLECTED" ||
                donation.status ===
                  "DISTRIBUTED"
                  ? "The medicine has been collected."
                  : "The NGO/Clinic will collect the medicine from your location."
              }
              date={
                donation.status ===
                  "COLLECTED" ||
                donation.status ===
                  "DISTRIBUTED"
                  ? "Collection completed"
                  : "Waiting for collection"
              }
              status={getTimelineStatus(
                "Collected"
              )}
            />


            {/* DISTRIBUTED */}

            <TimelineItem
              icon={
                <PackageCheck size={17} />
              }
              title="Distributed"
              description={
                donation.status ===
                  "DISTRIBUTED"
                  ? "Your medicine was distributed to someone in need."
                  : "Medicine will be distributed to someone in need."
              }
              date={
                donation.status ===
                  "DISTRIBUTED"
                  ? "Distribution completed"
                  : "Waiting for distribution"
              }
              status={getTimelineStatus(
                "Distributed"
              )}
              last
            />

          </div>

        </div>


        {/* =========================
            DETAILS CARD
        ========================= */}

        <div className="side-column">


          {/* DONATION DETAILS */}

          <div className="info-card">

            <div className="info-card-header">

              <h2>
                Donation Details
              </h2>

            </div>


            <div className="info-list">

              <InfoRow
                icon={
                  <PackageCheck size={16} />
                }
                label="Category"
                value={
                  donation.category ||
                  "-"
                }
              />


              <InfoRow
                icon={
                  <PackageCheck size={16} />
                }
                label="Quantity"
                value={`${donation.quantity} ${
                  donation.quantity === 1
                    ? "unit"
                    : "units"
                }`}
              />


              <InfoRow
                icon={
                  <CalendarDays size={16} />
                }
                label="Expiry"
                value={formatExpiry(
                  donation.expiryDate
                )}
              />


              <InfoRow
                icon={
                  <MapPin size={16} />
                }
                label="Your Location"
                value={
                  donation.location ||
                  "-"
                }
              />

              {donation.description && (

                <InfoRow
                  icon={
                    <Heart size={16} />
                  }
                  label="Description"
                  value={
                    donation.description
                  }
                />

              )}

            </div>

          </div>


          {/* MATCHED NGO */}

          <div className="info-card ngo-card">

            <div className="info-card-header">

              <h2>
                Matched NGO
              </h2>

            </div>


            <div className="ngo-content">

              <div className="ngo-icon">
                <Building2 size={20} />
              </div>


              <div>

                <strong>
                  {donation.status ===
                    "ACCEPTED" ||
                  donation.status ===
                    "COLLECTED" ||
                  donation.status ===
                    "DISTRIBUTED"
                    ? "NGO / Clinic Accepted"
                    : "Waiting for NGO Match"}
                </strong>

                <span>
                  NGO / Clinic
                </span>

              </div>

            </div>


            <div className="ngo-location">

              <MapPin size={15} />

              <span>
                {donation.location ||
                  "Location not available"}
              </span>

            </div>


            <div className="collection-message">

              <Truck size={16} />

              <span>

                {donation.status ===
                  "COLLECTED" ||
                donation.status ===
                  "DISTRIBUTED"
                  ? "Your donation has been collected."
                  : donation.status ===
                    "ACCEPTED"
                    ? "The NGO/Clinic will collect your donation."
                    : "An NGO/Clinic will be matched after verification."}

              </span>

            </div>

          </div>


          {/* IMPACT MESSAGE */}

          <div className="impact-card">

            <div className="impact-icon">
              <Heart size={20} />
            </div>

            <div>

              <strong>
                Your donation matters
              </strong>

              <p>
                This medicine can help someone
                who needs it.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =========================
          STYLES
      ========================= */}

      <style>{`

        /* =====================
           BACK
        ===================== */

        .back-button {
          display: flex;
          align-items: center;
          gap: 7px;

          border: none;
          background: transparent;

          color: #8b727b;

          font-size: 12px;
          font-weight: 600;

          cursor: pointer;

          padding: 0;
          margin-bottom: 20px;
        }

        .back-button:hover {
          color: #a51f48;
        }


        /* =====================
           HEADER
        ===================== */

        .details-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;

          gap: 20px;

          margin-bottom: 25px;
        }

        .eyebrow {
          margin: 0 0 8px;

          color: #a51f48;

          font-size: 11px;

          letter-spacing: 1.4px;

          font-weight: 800;
        }

        .details-header h1 {
          margin: 0 0 6px;

          color: #351f29;

          font-size: 34px;

          letter-spacing: -0.5px;
        }

        .header-subtitle {
          margin: 0;

          color: #8d777f;

          font-size: 13px;
        }


        /* =====================
           CURRENT STATUS
        ===================== */

        .current-status {
          display: flex;
          align-items: center;

          gap: 7px;

          background: #e7f2eb;

          color: #34704b;

          border-radius: 22px;

          padding: 9px 14px;

          font-size: 11px;

          font-weight: 700;

          white-space: nowrap;
        }


        /* =====================
           GRID
        ===================== */

        .details-grid {
          display: grid;

          grid-template-columns:
            minmax(0, 1.45fr)
            minmax(300px, 0.75fr);

          gap: 20px;

          align-items: start;
        }


        /* =====================
           CARDS
        ===================== */

        .tracking-card,
        .info-card,
        .impact-card {
          background: #fffdfc;

          border: 1px solid #eadfe2;

          border-radius: 18px;
        }

        .tracking-card {
          overflow: hidden;
        }

        .card-header {
          padding: 22px;

          border-bottom: 1px solid #eee4e6;
        }

        .card-header h2,
        .info-card-header h2 {
          margin: 0 0 5px;

          color: #38232d;

          font-size: 17px;
        }

        .card-header p {
          margin: 0;

          color: #9a858d;

          font-size: 12px;
        }


        /* =====================
           TIMELINE
        ===================== */

        .timeline {
          padding: 23px 25px 10px;
        }

        .timeline-item {
          display: flex;

          position: relative;

          min-height: 82px;
        }

        .timeline-left {
          width: 42px;

          display: flex;

          flex-direction: column;

          align-items: center;
        }

        .timeline-icon {
          width: 34px;
          height: 34px;

          border-radius: 50%;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;

          position: relative;

          z-index: 2;
        }

        .timeline-icon.completed {
          background: #e7f2eb;

          color: #34704b;
        }

        .timeline-icon.current {
          background: #f8e9ed;

          color: #a51f48;

          box-shadow:
            0 0 0 5px #fdf2f5;
        }

        .timeline-icon.upcoming {
          background: #f3edef;

          color: #ad9ca2;
        }

        .timeline-line {
          width: 1px;

          flex: 1;

          background: #dfd4d8;

          margin: 4px 0;
        }

        .timeline-item:last-child {
          min-height: auto;
        }

        .timeline-content {
          padding: 0 0 25px 15px;

          flex: 1;
        }

        .timeline-content h3 {
          margin: 2px 0 4px;

          color: #46303a;

          font-size: 13px;
        }

        .timeline-content p {
          margin: 0 0 5px;

          color: #8f7a82;

          font-size: 11px;

          line-height: 1.5;

          max-width: 500px;
        }

        .timeline-date {
          color: #b09da4;

          font-size: 10px;
        }


        /* =====================
           SIDE COLUMN
        ===================== */

        .side-column {
          display: flex;

          flex-direction: column;

          gap: 20px;
        }


        /* =====================
           INFO CARD
        ===================== */

        .info-card {
          overflow: hidden;
        }

        .info-card-header {
          padding: 19px 20px;

          border-bottom: 1px solid #eee4e6;
        }

        .info-card-header h2 {
          margin: 0;

          font-size: 15px;
        }

        .info-list {
          padding: 4px 20px;
        }

        .info-row {
          display: flex;

          align-items: flex-start;

          gap: 12px;

          padding: 15px 0;

          border-bottom: 1px solid #f0e7e9;
        }

        .info-row:last-child {
          border-bottom: none;
        }

        .info-row-icon {
          width: 33px;
          height: 33px;

          border-radius: 9px;

          background: #f8e9ed;

          color: #a51f48;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;
        }

        .info-row-text {
          flex: 1;
        }

        .info-row-label {
          display: block;

          color: #a08b93;

          font-size: 10px;

          margin-bottom: 3px;
        }

        .info-row-value {
          display: block;

          color: #4a3039;

          font-size: 12px;

          font-weight: 700;

          line-height: 1.5;

          word-break: break-word;
        }


        /* =====================
           NGO
        ===================== */

        .ngo-content {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 19px 20px 12px;
        }

        .ngo-icon {
          width: 42px;
          height: 42px;

          border-radius: 12px;

          background: #f8e9ed;

          color: #a51f48;

          display: flex;

          align-items: center;

          justify-content: center;
        }

        .ngo-content strong {
          display: block;

          color: #46303a;

          font-size: 13px;

          margin-bottom: 4px;
        }

        .ngo-content span {
          color: #9a858d;

          font-size: 10px;
        }

        .ngo-location {
          display: flex;

          align-items: center;

          gap: 7px;

          padding: 5px 20px 15px;

          color: #8e7881;

          font-size: 11px;
        }

        .ngo-location svg {
          color: #a51f48;
        }

        .collection-message {
          display: flex;

          align-items: flex-start;

          gap: 8px;

          margin: 0 20px 20px;

          padding: 12px;

          border-radius: 10px;

          background: #fdf5e8;

          color: #8b641f;

          font-size: 10px;

          line-height: 1.5;
        }

        .collection-message svg {
          flex-shrink: 0;

          margin-top: 1px;
        }


        /* =====================
           IMPACT
        ===================== */

        .impact-card {
          display: flex;

          align-items: center;

          gap: 12px;

          padding: 18px;

          background: #f8e9ed;

          border-color: #edd6dc;
        }

        .impact-icon {
          width: 40px;
          height: 40px;

          border-radius: 11px;

          background: #fff8fa;

          color: #a51f48;

          display: flex;

          align-items: center;

          justify-content: center;

          flex-shrink: 0;
        }

        .impact-card strong {
          display: block;

          color: #7e1d3b;

          font-size: 12px;

          margin-bottom: 3px;
        }

        .impact-card p {
          margin: 0;

          color: #876f78;

          font-size: 10px;

          line-height: 1.4;
        }


        /* =====================
           RESPONSIVE
        ===================== */

        @media (max-width: 900px) {

          .details-grid {
            grid-template-columns: 1fr;
          }

        }


        @media (max-width: 650px) {

          .details-header {
            align-items: flex-start;

            flex-direction: column;
          }

          .details-header h1 {
            font-size: 28px;
          }

          .timeline {
            padding-left: 17px;
            padding-right: 17px;
          }

          .current-status {
            align-self: flex-start;
          }

        }

      `}</style>

    </DonorLayout>
  );
}


/* =========================
   TIMELINE ITEM
========================= */

interface TimelineItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  date: string;
  status:
    | "completed"
    | "current"
    | "upcoming";
  last?: boolean;
}

function TimelineItem({
  icon,
  title,
  description,
  date,
  status,
  last = false,
}: TimelineItemProps) {

  return (
    <div
      className="timeline-item"
      style={
        last
          ? {
              minHeight: "auto",
            }
          : undefined
      }
    >

      <div className="timeline-left">

        <div
          className={`timeline-icon ${status}`}
        >
          {icon}
        </div>

        {!last && (
          <div className="timeline-line" />
        )}

      </div>


      <div className="timeline-content">

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

        <span className="timeline-date">
          {date}
        </span>

      </div>

    </div>
  );
}


/* =========================
   INFO ROW
========================= */

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoRow({
  icon,
  label,
  value,
}: InfoRowProps) {

  return (
    <div className="info-row">

      <div className="info-row-icon">
        {icon}
      </div>

      <div className="info-row-text">

        <span className="info-row-label">
          {label}
        </span>

        <span className="info-row-value">
          {value}
          
        </span>

      </div>

    </div>
  );
}


export default DonationDetails;