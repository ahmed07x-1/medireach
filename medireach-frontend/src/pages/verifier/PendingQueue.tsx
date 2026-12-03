import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  AlertTriangle,
  ClipboardCheck,
  Clock,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import VerifierLayout from "../../components/VerifierLayout";
import { API_BASE_URL } from "../../config/api";

interface BackendDonation {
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

interface Donation {
  id: number;
  medicine: string;
  quantity: string;
  donor: string;
  expiry: string;
  category: string;
  submitted: string;
  flagged: boolean;
}

const PendingQueue: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<
    "all" | "flagged" | "standard"
  >("all");

  const [searchTerm, setSearchTerm] = useState("");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const formatExpiry = (date: string) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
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

    const difference =
      now.getTime() - created.getTime();

    const minutes = Math.floor(
      difference / (1000 * 60)
    );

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

  const isFlagged = (donation: BackendDonation) => {
    if (!donation.expiryDate) return false;

    const expiry = new Date(donation.expiryDate);
    const today = new Date();

    const difference =
      expiry.getTime() - today.getTime();

    const daysRemaining =
      difference / (1000 * 60 * 60 * 24);

    // AI-style frontend flag for now:
    // donation is flagged when expiry is within 6 months.
    return daysRemaining <= 180;
  };

  const fetchPendingDonations = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/api/verifier/donations/pending`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load pending donations (${response.status})`
        );
      }

      const data: BackendDonation[] =
        await response.json();

      const mappedDonations: Donation[] = data.map(
        (donation) => ({
          id: donation.id,
          medicine: donation.medicineName,
          quantity: `${donation.quantity}`,
          donor: `Donor #${donation.donorId}`,
          expiry: formatExpiry(donation.expiryDate),
          category: donation.category,
          submitted: formatSubmitted(
            donation.createdAt
          ),
          flagged: isFlagged(donation),
        })
      );

      setDonations(mappedDonations);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending donations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingDonations();
  }, []);

  const filteredDonations = useMemo(() => {
    return donations.filter((donation) => {
      const search = searchTerm
        .toLowerCase()
        .trim();

      const matchesSearch =
        !search ||
        donation.medicine
          .toLowerCase()
          .includes(search) ||
        donation.category
          .toLowerCase()
          .includes(search) ||
        donation.id
          .toString()
          .toLowerCase()
          .includes(search);

      const matchesTab =
        activeTab === "all" ||
        (activeTab === "flagged" &&
          donation.flagged) ||
        (activeTab === "standard" &&
          !donation.flagged);

      return matchesSearch && matchesTab;
    });
  }, [searchTerm, activeTab, donations]);

  const flaggedCount = donations.filter(
    (item) => item.flagged
  ).length;

  const standardCount =
    donations.length - flaggedCount;

  return (
    <VerifierLayout>
      <div className="pending-page">

        <div className="page-header">

          <button
            className="back-button"
            onClick={() =>
              navigate("/verifier/dashboard")
            }
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="title-row">

            <div>
              <h1>Pending Queue</h1>

              <p>
                Every donation waiting on a human
                decision, oldest first.
              </p>
            </div>

            <div className="queue-count">
              <ClipboardCheck size={17} />
              {donations.length} Pending
            </div>

          </div>

        </div>

        <div className="search-card">

          <div className="search-box">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search by medicine name..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />

          </div>

        </div>

        <div className="tabs-card">

          <button
            className={
              activeTab === "all"
                ? "tab active"
                : "tab"
            }
            onClick={() => setActiveTab("all")}
          >
            All
            <span>{donations.length}</span>
          </button>

          <button
            className={
              activeTab === "flagged"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("flagged")
            }
          >
            <AlertTriangle size={14} />
            Flagged by AI
            <span>{flaggedCount}</span>
          </button>

          <button
            className={
              activeTab === "standard"
                ? "tab active"
                : "tab"
            }
            onClick={() =>
              setActiveTab("standard")
            }
          >
            Standard
            <span>{standardCount}</span>
          </button>

        </div>

        <div className="queue-card">

          {loading ? (

            <div className="empty-state">
              <ClipboardCheck size={40} />
              <h3>Loading pending donations...</h3>
              <p>
                Please wait while we fetch the
                verification queue.
              </p>
            </div>

          ) : error ? (

            <div className="empty-state">

              <AlertTriangle size={40} />

              <h3>
                Unable to load donations
              </h3>

              <p>{error}</p>

              <button
                className="retry-button"
                onClick={fetchPendingDonations}
              >
                Try Again
              </button>

            </div>

          ) : filteredDonations.length === 0 ? (

            <div className="empty-state">

              <Search size={40} />

              <h3>No donations found</h3>

              <p>
                {donations.length === 0
                  ? "There are currently no donations waiting for verification."
                  : "Try another medicine name or tab."}
              </p>

            </div>

          ) : (

            <>
              <div className="table-header">

                <span>MEDICINE</span>
                <span>QUANTITY</span>
                <span>DONOR</span>
                <span>EXPIRY</span>
                <span>CATEGORY</span>
                <span>SUBMITTED</span>
                <span></span>

              </div>

              {filteredDonations.map(
                (donation) => (

                  <div
                    className="table-row"
                    key={donation.id}
                  >

                    <div className="medicine-cell">

                      <div className="medicine-icon">
                        <ClipboardCheck
                          size={17}
                        />
                      </div>

                      <div>

                        <strong>
                          {donation.medicine}
                        </strong>

                        <small>
                          Donation #{donation.id}
                        </small>

                      </div>

                    </div>

                    <div className="cell">
                      {donation.quantity}
                    </div>

                    <div className="cell">
                      {donation.donor}
                    </div>

                    <div className="expiry-cell">

                      {donation.flagged && (
                        <AlertTriangle size={13} />
                      )}

                      <span>
                        {donation.expiry}
                      </span>

                    </div>

                    <div className="cell">

                      <span className="category-badge">
                        {donation.category}
                      </span>

                    </div>

                    <div className="submitted-cell">

                      <Clock size={13} />

                      {donation.submitted}

                    </div>

                    <div>

                      <button
                        className="review-button"
                        onClick={() =>
                          navigate(
                            `/verifier/donation/${donation.id}`
                          )
                        }
                      >
                        Review
                        <ChevronRight size={14} />
                      </button>

                    </div>

                  </div>

                )
              )}
            </>
          )}

          <div className="showing-footer">
            Showing {filteredDonations.length} of{" "}
            {donations.length} pending donations
          </div>

        </div>

        <div className="ai-notice">

          <div className="ai-notice-icon">
            <AlertTriangle size={18} />
          </div>

          <div>

            <strong>
              AI assistance does not replace your
              decision
            </strong>

            <p>
              AI flags possible expiry or data issues.
              Every donation must still be reviewed
              and approved by a human verifier.
            </p>

          </div>

        </div>

      </div>

      <style>{`

        .pending-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 30px;
          color: #3f2931;
        }

        .page-header {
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

        .back-button:hover {
          color: #8f2444;
        }

        .title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .title-row h1 {
          margin: 0 0 6px;
          font-size: 29px;
          font-weight: 800;
        }

        .title-row p {
          margin: 0;
          color: #806d75;
          font-size: 13px;
        }

        .queue-count {
          display: flex;
          align-items: center;
          gap: 7px;
          background: #faedf1;
          color: #a92d52;
          border-radius: 20px;
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }

        .search-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 12px;
        }

        .search-box {
          height: 44px;
          border: 1px solid #ddd0d5;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 0 13px;
          color: #927d85;
        }

        .search-box:focus-within {
          border-color: #a92d52;
          box-shadow:
            0 0 0 3px
            rgba(169, 45, 82, 0.07);
        }

        .search-box input {
          width: 100%;
          border: none;
          outline: none;
          font-family: inherit;
          color: #3f2931;
          font-size: 13px;
        }

        .search-box input::placeholder {
          color: #a28e95;
        }

        .tabs-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 14px 14px 0 0;
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 7px 12px 0;
        }

        .tab {
          border: none;
          background: transparent;
          color: #826e76;
          padding: 11px 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          border-bottom: 2px solid transparent;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .tab span {
          min-width: 19px;
          height: 19px;
          border-radius: 50%;
          background: #f2ebed;
          color: #7f6b73;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
        }

        .tab.active {
          color: #a92d52;
          border-bottom-color: #a92d52;
        }

        .tab.active span {
          background: #fae9ee;
          color: #a92d52;
        }

        .queue-card {
          background: white;
          border: 1px solid #eadfe2;
          border-top: none;
          border-radius: 0 0 14px 14px;
          overflow: hidden;
        }

        .table-header,
        .table-row {
          display: grid;
          grid-template-columns:
            1.5fr
            0.8fr
            1.05fr
            1fr
            1fr
            0.9fr
            80px;
          align-items: center;
          gap: 13px;
        }

        .table-header {
          background: #fcf9fa;
          padding: 12px 18px;
          border-bottom: 1px solid #eee5e8;
        }

        .table-header span {
          color: #a08b93;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.6px;
        }

        .table-row {
          padding: 15px 18px;
          border-bottom: 1px solid #f1e9eb;
          min-height: 68px;
        }

        .medicine-cell {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
        }

        .medicine-icon {
          width: 35px;
          height: 35px;
          border-radius: 8px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .medicine-cell strong {
          display: block;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .medicine-cell small {
          color: #aa969d;
          font-size: 8px;
        }

        .cell {
          color: #5f4b54;
          font-size: 10px;
        }

        .expiry-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #59464e;
          font-size: 10px;
        }

        .expiry-cell svg {
          color: #b17c1e;
        }

        .category-badge {
          display: inline-block;
          background: #f6f0f2;
          color: #735f68;
          border-radius: 15px;
          padding: 5px 7px;
          font-size: 8px;
          white-space: nowrap;
        }

        .submitted-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #89757d;
          font-size: 9px;
        }

        .review-button {
          border: 1px solid #ead0d8;
          background: #fff7f9;
          color: #a92d52;
          border-radius: 7px;
          padding: 7px 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          width: 100%;
          font-family: inherit;
          font-size: 9px;
          font-weight: 750;
          cursor: pointer;
        }

        .review-button:hover {
          background: #fae9ee;
        }

        .showing-footer {
          padding: 14px 18px;
          color: #97838b;
          font-size: 9px;
          border-top: 1px solid #f0e7e9;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #a92d52;
        }

        .empty-state h3 {
          margin: 12px 0 5px;
          color: #4b3840;
          font-size: 15px;
        }

        .empty-state p {
          margin: 0 auto;
          max-width: 600px;
          color: #89757d;
          font-size: 11px;
        }

        .retry-button {
          margin-top: 15px;
          border: none;
          background: #a92d52;
          color: white;
          padding: 9px 16px;
          border-radius: 7px;
          cursor: pointer;
          font-weight: 700;
        }

        .ai-notice {
          margin-top: 17px;
          background: #fff9ec;
          border: 1px solid #f0dfb4;
          border-radius: 12px;
          padding: 14px 17px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .ai-notice-icon {
          width: 35px;
          height: 35px;
          border-radius: 8px;
          background: #fff0c9;
          color: #a8751d;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ai-notice strong {
          display: block;
          color: #755b28;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .ai-notice p {
          margin: 0;
          color: #8d7959;
          font-size: 9px;
          line-height: 1.5;
        }

        @media (max-width: 1050px) {

          .table-header,
          .table-row {
            grid-template-columns:
              1.5fr
              0.8fr
              1fr
              1fr
              1fr
              75px;
          }

          .table-header span:nth-child(6) {
            display: none;
          }

          .submitted-cell {
            display: none;
          }

        }

        @media (max-width: 800px) {

          .pending-page {
            padding: 22px 16px;
          }

          .title-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .queue-count {
            align-self: flex-start;
          }

          .table-header {
            display: none;
          }

          .table-row {
            display: flex;
            flex-wrap: wrap;
            gap: 11px;
            padding: 16px;
          }

          .medicine-cell {
            width: 100%;
          }

          .cell {
            flex: 1;
            min-width: 100px;
            background: #fcf9fa;
            padding: 8px;
            border-radius: 7px;
          }

          .expiry-cell {
            flex: 1;
            min-width: 100px;
            background: #fcf9fa;
            padding: 8px;
            border-radius: 7px;
          }

          .review-button {
            width: auto;
            min-width: 95px;
          }

        }

        @media (max-width: 500px) {

          .pending-page {
            padding: 18px 12px;
          }

          .title-row h1 {
            font-size: 24px;
          }

          .tabs-card {
            overflow-x: auto;
          }

          .tab {
            white-space: nowrap;
            padding-left: 10px;
            padding-right: 10px;
          }

          .cell,
          .expiry-cell {
            min-width: calc(50% - 6px);
          }

          .ai-notice {
            align-items: flex-start;
          }

        }

      `}</style>
    </VerifierLayout>
  );
};

export default PendingQueue;