import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Package,
  Search,
  CalendarDays,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import NgoLayout from "../../components/NgoLayout";

import {
  formatDateOnly,
  ngoApi,
} from "../../api/ngoApi";

import type {
  Donation,
} from "../../api/ngoApi";

const SearchDonations: React.FC = () => {
  const navigate = useNavigate();

  const [donations, setDonations] = useState<Donation[]>([]);

  const [searchTerm, setSearchTerm] = useState("");

  const [category, setCategory] = useState("All");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [acceptingId, setAcceptingId] =
    useState<number | null>(null);

  const loadDonations = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await ngoApi.getAvailableDonations();

      setDonations(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load donations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
  }, []);

  /*
   * Categories are generated from actual backend data.
   * Nothing is hardcoded here.
   */
  const categories = useMemo(() => {
    const values = donations
      .map((donation) => donation.category)
      .filter(
        (value): value is string =>
          Boolean(value && value.trim())
      );

    return [
      "All",
      ...Array.from(new Set(values)),
    ];
  }, [donations]);

  const filteredDonations = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return donations.filter((donation) => {
      const medicineMatches =
        search === "" ||
        donation.medicineName
          .toLowerCase()
          .includes(search) ||
        donation.category
          .toLowerCase()
          .includes(search) ||
        donation.location
          .toLowerCase()
          .includes(search);

      const categoryMatches =
        category === "All" ||
        donation.category === category;

      return (
        medicineMatches &&
        categoryMatches
      );
    });
  }, [
    donations,
    searchTerm,
    category,
  ]);

  const handleAccept = async (id: number) => {
    try {
      setAcceptingId(id);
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
      setAcceptingId(null);
    }
  };

  return (
    <NgoLayout>
      <div className="search-page">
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
              <h1>Search Donations</h1>

              <p>
                Search verified medicines currently available
                for your organization.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadDonations}
              disabled={loading}
            >
              <RefreshCw
                size={16}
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

        {/* SEARCH */}
        <div className="search-card">
          <div className="search-input-wrapper">
            <Search size={18} />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search by medicine, category or location..."
            />
          </div>

          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
          >
            {categories.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* RESULTS */}
        <div className="results-header">
          <div>
            <h2>Verified Donations</h2>

            <p>
              Results are loaded directly from the backend.
            </p>
          </div>

          <span>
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
              Fetching verified medicines.
            </p>
          </div>
        ) : filteredDonations.length === 0 ? (
          <div className="empty-state">
            <Package size={42} />

            <h3>No donations found</h3>

            <p>
              No approved donation matches your search.
            </p>
          </div>
        ) : (
          <div className="donation-grid">
            {filteredDonations.map(
              (donation) => (
                <div
                  className="donation-card"
                  key={donation.id}
                >
                  <div className="card-header">
                    <div className="medicine-icon">
                      <Package size={20} />
                    </div>

                    <div>
                      <h3>
                        {donation.medicineName}
                      </h3>

                      <span>
                        {donation.category}
                      </span>
                    </div>
                  </div>

                  <div className="info-list">
                    <div>
                      <Package size={15} />
                      <span>Quantity</span>
                      <strong>
                        {donation.quantity}
                      </strong>
                    </div>

                    <div>
                      <CalendarDays size={15} />
                      <span>Expiry</span>
                      <strong>
                        {formatDateOnly(
                          donation.expiryDate
                        )}
                      </strong>
                    </div>

                    <div>
                      <MapPin size={15} />
                      <span>Location</span>
                      <strong>
                        {donation.location ||
                          "Unavailable"}
                      </strong>
                    </div>
                  </div>

                  {donation.description && (
                    <p className="description">
                      {donation.description}
                    </p>
                  )}

                  <button
                    className="accept-button"
                    disabled={
                      acceptingId === donation.id
                    }
                    onClick={() =>
                      handleAccept(
                        donation.id
                      )
                    }
                  >
                    <CheckCircle size={16} />

                    {acceptingId === donation.id
                      ? "Accepting..."
                      : "Accept Donation"}
                  </button>
                </div>
              )
            )}
          </div>
        )}
      </div>

      <style>{`
        .search-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 28px;
          color: #3f2931;
        }

        .page-header {
          margin-bottom: 23px;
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
          gap: 15px;
        }

        .page-header h1 {
          margin: 0 0 7px;
          font-size: 30px;
        }

        .page-header p {
          margin: 0;
          color: #7c6870;
          font-size: 14px;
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
          font-weight: 700;
          cursor: pointer;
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
          padding: 13px 15px;
          margin-bottom: 18px;
          border-radius: 10px;
          background: #fff1f3;
          border: 1px solid #f0cbd4;
          color: #a92d52;
          font-size: 13px;
        }

        .search-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          padding: 16px;
          display: flex;
          gap: 12px;
          margin-bottom: 25px;
        }

        .search-input-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid #e5d9dd;
          border-radius: 10px;
          padding: 0 12px;
          color: #a92d52;
        }

        .search-input-wrapper input {
          width: 100%;
          border: none;
          outline: none;
          padding: 11px 0;
          font-size: 13px;
        }

        .search-card select {
          min-width: 190px;
          border: 1px solid #e5d9dd;
          border-radius: 10px;
          padding: 0 11px;
          background: white;
          color: #59464e;
          outline: none;
        }

        .results-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 14px;
        }

        .results-header h2 {
          margin: 0 0 4px;
          font-size: 19px;
        }

        .results-header p {
          margin: 0;
          color: #806c73;
          font-size: 12px;
        }

        .results-header > span {
          color: #a92d52;
          background: #f7e9ed;
          border-radius: 20px;
          padding: 7px 11px;
          font-size: 12px;
          font-weight: 700;
        }

        .donation-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
        }

        .donation-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          padding: 19px;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }

        .medicine-icon {
          width: 42px;
          height: 42px;
          border-radius: 11px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-header h3 {
          margin: 0 0 4px;
          font-size: 16px;
        }

        .card-header span {
          color: #89757d;
          font-size: 11px;
        }

        .info-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
          margin-bottom: 15px;
        }

        .info-list div {
          display: grid;
          grid-template-columns: 18px 75px 1fr;
          gap: 6px;
          align-items: center;
          font-size: 12px;
        }

        .info-list svg {
          color: #a92d52;
        }

        .info-list span {
          color: #89757d;
        }

        .info-list strong {
          color: #4c3941;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .description {
          border-top: 1px solid #eee4e7;
          padding-top: 12px;
          margin: 0 0 14px;
          color: #806c73;
          font-size: 12px;
          line-height: 1.5;
        }

        .accept-button {
          width: 100%;
          border: none;
          background: #a92d52;
          color: white;
          border-radius: 9px;
          padding: 10px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .accept-button:disabled {
          opacity: .6;
        }

        .empty-state {
          text-align: center;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 16px;
          padding: 60px 20px;
          color: #a92d52;
        }

        .empty-state h3 {
          color: #4b3840;
          margin: 12px 0 5px;
        }

        .empty-state p {
          color: #8a757d;
          margin: 0;
          font-size: 13px;
        }

        @media (max-width: 950px) {
          .donation-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 700px) {
          .search-page {
            padding: 18px 14px;
          }

          .header-row {
            flex-direction: column;
            align-items: flex-start;
          }

          .search-card {
            flex-direction: column;
          }

          .search-card select {
            height: 42px;
          }

          .donation-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </NgoLayout>
  );
};

export default SearchDonations;