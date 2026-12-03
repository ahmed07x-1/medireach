import { useEffect, useState } from "react";
import {
  ArrowRight,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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

function MyDonations() {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] =
    useState("All");

  const [donations, setDonations] =
    useState<Donation[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =========================
     GET LOGGED-IN DONOR
  ========================= */

  const getLoggedInDonorId = (): number | null => {
    try {
      const storedUser =
        localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      const user = JSON.parse(storedUser);

      if (!user.id) {
        return null;
      }

      return Number(user.id);
    } catch (error) {
      console.error(
        "Unable to read logged-in user:",
        error
      );

      return null;
    }
  };

  /* =========================
     FETCH DONATIONS
  ========================= */

  const fetchDonations = async () => {
    setLoading(true);
    setError("");

    const donorId =
      getLoggedInDonorId();

    if (!donorId) {
      setError(
        "Unable to identify the logged-in donor. Please login again."
      );

      setLoading(false);
      return;
    }

    try {
      const token =
        localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/api/donations/donor/${donorId}`,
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load donations."
        );
      }

      setDonations(data);

    } catch (error) {
      console.error(
        "Error fetching donations:",
        error
      );

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError(
          "Unable to load your donations."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  /* =========================
     LOAD WHEN PAGE OPENS
  ========================= */

  useEffect(() => {
    fetchDonations();
  }, []);

  /* =========================
     FORMAT EXPIRY
  ========================= */

  const formatExpiry = (
    expiryDate: string
  ) => {
    if (!expiryDate) {
      return "-";
    }

    const date = new Date(expiryDate);

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        year: "numeric",
      }
    );
  };

  /* =========================
     FORMAT SUBMITTED DATE
  ========================= */

  const formatSubmitted = (
    createdAt: string
  ) => {
    if (!createdAt) {
      return "-";
    }

    const created =
      new Date(createdAt);

    const now = new Date();

    const difference =
      now.getTime() -
      created.getTime();

    const days = Math.floor(
      difference /
        (1000 * 60 * 60 * 24)
    );

    if (days === 0) {
      return "Today";
    }

    if (days === 1) {
      return "1 day ago";
    }

    if (days < 7) {
      return `${days} days ago`;
    }

    if (days < 14) {
      return "1 week ago";
    }

    if (days < 30) {
      return `${Math.floor(
        days / 7
      )} weeks ago`;
    }

    return created.toLocaleDateString(
      "en-US",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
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
        return "Pending";

      case "APPROVED":
        return "Verified";

      case "REJECTED":
        return "Rejected";

      case "ACCEPTED":
        return "Accepted";

      case "COLLECTED":
        return "Collected";

      case "DISTRIBUTED":
        return "Distributed";

      default:
        return status;
    }
  };

  /* =========================
     FILTER DONATIONS
  ========================= */

  const filteredDonations =
    activeFilter === "All"
      ? donations
      : donations.filter(
          (donation) =>
            getDisplayStatus(
              donation.status
            ) === activeFilter
        );

  /* =========================
     RENDER
  ========================= */

  return (
    <DonorLayout>

      {/* =========================
          PAGE HEADER
      ========================= */}

      <section className="page-header">

        <div>

          <p className="eyebrow">
            MY DONATIONS
          </p>

          <h1>
            My Donations
          </h1>

          <p className="page-description">
            Track every medicine you've listed,
            from submission to delivery.
          </p>

        </div>

        <div className="header-actions">

          <button
            className="refresh-button"
            onClick={fetchDonations}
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

          <button
            className="new-donation-button"
            onClick={() =>
              navigate(
                "/donor/donate"
              )
            }
          >
            <Plus size={17} />
            New Donation
          </button>

        </div>

      </section>

      {/* =========================
          ERROR MESSAGE
      ========================= */}

      {error && (

        <div className="error-message">

          <strong>
            Unable to load donations
          </strong>

          <p>
            {error}
          </p>

        </div>

      )}

      {/* =========================
          DONATIONS CARD
      ========================= */}

      <section className="donations-card">

        {/* FILTERS */}

        <div className="filters">

          {[
            "All",
            "Pending",
            "Accepted",
            "Distributed",
            "Rejected",
          ].map((filter) => (

            <button
              key={filter}
              className={
                activeFilter === filter
                  ? "filter-button active"
                  : "filter-button"
              }
              onClick={() =>
                setActiveFilter(
                  filter
                )
              }
            >
              {filter}
            </button>

          ))}

        </div>

        {/* =========================
            LOADING
        ========================= */}

        {loading ? (

          <div className="loading-state">

            <div className="loading-spinner" />

            <h3>
              Loading donations...
            </h3>

            <p>
              Fetching your donations
              from MediReach.
            </p>

          </div>

        ) : (

          <>

            {/* =========================
                TABLE
            ========================= */}

            <div className="table-container">

              <table>

                <thead>

                  <tr>

                    <th>
                      MEDICINE
                    </th>

                    <th>
                      QUANTITY
                    </th>

                    <th>
                      EXPIRY
                    </th>

                    <th>
                      STATUS
                    </th>

                    <th>
                      SUBMITTED
                    </th>

                    <th>
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredDonations.map(
                    (donation) => {

                      const displayStatus =
                        getDisplayStatus(
                          donation.status
                        );

                      return (

                        <tr
                          key={
                            donation.id
                          }
                        >

                          {/* MEDICINE */}

                          <td>

                            <div className="medicine-cell">

                              <div className="medicine-icon">
                                +
                              </div>

                              <strong>
                                {
                                  donation.medicineName
                                }
                              </strong>

                            </div>

                          </td>

                          {/* QUANTITY */}

                          <td>
                            {
                              donation.quantity
                            }
                          </td>

                          {/* EXPIRY */}

                          <td>
                            {formatExpiry(
                              donation.expiryDate
                            )}
                          </td>

                          {/* STATUS */}

                          <td>

                            <StatusBadge
                              status={
                                displayStatus
                              }
                            />

                          </td>

                          {/* SUBMITTED */}

                          <td>
                            {formatSubmitted(
                              donation.createdAt
                            )}
                          </td>

                          {/* ACTION */}

                          <td>

                            <button
                              className="details-button"
                              onClick={() =>
                                navigate(
                                  `/donor/donations/${donation.id}`
                                )
                              }
                            >
                              <ArrowRight
                                size={15}
                              />
                            </button>

                          </td>

                        </tr>

                      );
                    }
                  )}

                </tbody>

              </table>

              {/* EMPTY STATE */}

              {filteredDonations.length ===
                0 && (

                <div className="empty-state">

                  <div className="empty-icon">
                    +
                  </div>

                  <h3>
                    No donations found
                  </h3>

                  <p>
                    You don't have any
                    donations in this
                    category yet.
                  </p>

                </div>

              )}

            </div>

            {/* FOOTER */}

            <div className="table-footer">

              <span>
                Showing{" "}
                {
                  filteredDonations.length
                }{" "}
                of{" "}
                {donations.length}{" "}
                donations
              </span>

            </div>

          </>

        )}

      </section>


      {/* =========================
          STYLES
      ========================= */}

      <style>{`

        /* =====================
           PAGE HEADER
        ===================== */

        .page-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 28px;
        }

        .eyebrow {
          color: #a51f48;
          font-size: 11px;
          letter-spacing: 1.4px;
          font-weight: 800;
          margin: 0 0 8px;
        }

        .page-header h1 {
          margin: 0 0 8px;
          color: #351f29;
          font-size: 34px;
          letter-spacing: -0.5px;
        }

        .page-description {
          margin: 0;
          color: #826d76;
          font-size: 14px;
        }


        /* =====================
           HEADER ACTIONS
        ===================== */

        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }


        /* =====================
           REFRESH BUTTON
        ===================== */

        .refresh-button {
          display: flex;
          align-items: center;
          gap: 7px;

          border: 1px solid #eadfe2;
          background: #fffdfc;
          color: #826d76;

          padding: 11px 15px;

          border-radius: 25px;

          font-size: 12px;
          font-weight: 600;

          cursor: pointer;
        }

        .refresh-button:hover {
          border-color: #d9c4cb;
          color: #a51f48;
          background: #fffafb;
        }

        .refresh-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinning {
          animation: spin 0.8s linear infinite;
        }


        /* =====================
           NEW DONATION BUTTON
        ===================== */

        .new-donation-button {
          display: flex;
          align-items: center;
          gap: 7px;

          border: none;
          background: #a51f48;
          color: white;

          padding: 13px 20px;

          border-radius: 25px;

          font-size: 13px;
          font-weight: 700;

          cursor: pointer;
          white-space: nowrap;
        }

        .new-donation-button:hover {
          background: #8e1c40;
        }


        /* =====================
           ERROR
        ===================== */

        .error-message {
          margin-bottom: 20px;
          padding: 14px 16px;

          border: 1px solid #eccfd6;
          border-radius: 12px;

          background: #fff3f5;
          color: #a51f48;
        }

        .error-message strong {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .error-message p {
          margin: 0;
          color: #8d5b69;
          font-size: 11px;
        }


        /* =====================
           MAIN CARD
        ===================== */

        .donations-card {
          background: #fffdfc;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          overflow: hidden;
        }


        /* =====================
           FILTERS
        ===================== */

        .filters {
          display: flex;
          align-items: center;
          gap: 6px;

          padding: 17px 22px;

          border-bottom: 1px solid #eee4e6;
        }

        .filter-button {
          border: none;
          background: transparent;

          color: #907b83;

          padding: 8px 15px;

          border-radius: 20px;

          font-size: 12px;
          font-weight: 600;

          cursor: pointer;
        }

        .filter-button:hover {
          background: #f8e9ed;
          color: #a51f48;
        }

        .filter-button.active {
          background: #f8e9ed;
          color: #a51f48;
          font-weight: 700;
        }


        /* =====================
           LOADING
        ===================== */

        .loading-state {
          text-align: center;
          padding: 70px 20px;
        }

        .loading-spinner {
          width: 32px;
          height: 32px;

          margin: 0 auto 15px;

          border: 3px solid #f0e2e6;
          border-top-color: #a51f48;

          border-radius: 50%;

          animation: spin 0.8s linear infinite;
        }

        .loading-state h3 {
          margin: 0 0 5px;

          color: #3b252e;

          font-size: 15px;
        }

        .loading-state p {
          margin: 0;

          color: #9a858d;

          font-size: 11px;
        }


        /* =====================
           TABLE
        ===================== */

        .table-container {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 750px;
        }

        thead {
          background: #fcf8f9;
        }

        th {
          padding: 13px 20px;

          text-align: left;

          color: #a08b93;

          font-size: 10px;
          font-weight: 800;

          letter-spacing: 0.7px;

          border-bottom: 1px solid #eee4e6;
        }

        td {
          padding: 15px 20px;

          color: #67535c;

          font-size: 12px;

          border-bottom: 1px solid #f0e7e9;
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        tbody tr:hover {
          background: #fffafb;
        }


        /* =====================
           MEDICINE CELL
        ===================== */

        .medicine-cell {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .medicine-icon {
          width: 34px;
          height: 34px;

          border-radius: 9px;

          background: #f8e9ed;
          color: #a51f48;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 19px;
          font-weight: 700;

          flex-shrink: 0;
        }

        .medicine-cell strong {
          color: #3b252e;
          font-size: 12px;
          white-space: nowrap;
        }


        /* =====================
           STATUS BADGES
        ===================== */

        .status-badge {
          display: inline-block;

          padding: 6px 10px;

          border-radius: 20px;

          font-size: 10px;
          font-weight: 700;

          white-space: nowrap;
        }

        .status-accepted {
          background: #f4e6d5;
          color: #8b5a19;
        }

        .status-pending {
          background: #f5eee0;
          color: #96702c;
        }

        .status-distributed {
          background: #e7f2eb;
          color: #34704b;
        }

        .status-verified {
          background: #eee8f5;
          color: #6a4d88;
        }

        .status-collected {
          background: #e5eef6;
          color: #416b8d;
        }

        .status-rejected {
          background: #f7e5e5;
          color: #a34a4a;
        }


        /* =====================
           DETAILS BUTTON
        ===================== */

        .details-button {
          width: 30px;
          height: 30px;

          display: flex;
          align-items: center;
          justify-content: center;

          border: none;

          background: #f8e9ed;
          color: #a51f48;

          border-radius: 50%;

          cursor: pointer;
        }

        .details-button:hover {
          background: #a51f48;
          color: white;
        }


        /* =====================
           TABLE FOOTER
        ===================== */

        .table-footer {
          padding: 16px 22px;

          border-top: 1px solid #eee4e6;

          color: #9a858d;

          font-size: 11px;
        }


        /* =====================
           EMPTY STATE
        ===================== */

        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-icon {
          width: 45px;
          height: 45px;

          margin: 0 auto 12px;

          border-radius: 12px;

          background: #f8e9ed;
          color: #a51f48;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 24px;
          font-weight: 700;
        }

        .empty-state h3 {
          margin: 0 0 5px;

          color: #3b252e;

          font-size: 16px;
        }

        .empty-state p {
          margin: 0;

          color: #9a858d;

          font-size: 12px;
        }


        /* =====================
           ANIMATION
        ===================== */

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }


        /* =====================
           RESPONSIVE
        ===================== */

        @media (max-width: 750px) {

          .page-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .page-header h1 {
            font-size: 28px;
          }

          .header-actions {
            width: 100%;
          }

          .refresh-button,
          .new-donation-button {
            flex: 1;
            justify-content: center;
          }

          .filters {
            overflow-x: auto;
            padding: 14px;
          }

          .filter-button {
            white-space: nowrap;
          }

        }


        @media (max-width: 500px) {

          .donations-card {
            border-radius: 14px;
          }

          .header-actions {
            flex-direction: column;
          }

          .refresh-button,
          .new-donation-button {
            width: 100%;
          }

        }

      `}</style>

    </DonorLayout>
  );
}


/* =========================
   STATUS BADGE
========================= */

function StatusBadge({
  status,
}: {
  status: string;
}) {

  let className = "status-badge";

  if (status === "Accepted") {
    className +=
      " status-accepted";
  }

  if (status === "Pending") {
    className +=
      " status-pending";
  }

  if (status === "Distributed") {
    className +=
      " status-distributed";
  }

  if (status === "Verified") {
    className +=
      " status-verified";
  }

  if (status === "Collected") {
    className +=
      " status-collected";
  }

  if (status === "Rejected") {
    className +=
      " status-rejected";
  }

  return (
    <span className={className}>
      {status}
    </span>
  );
}

export default MyDonations;