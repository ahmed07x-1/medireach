import {
  ArrowRight,
  Clock3,
  CheckCircle2,
  Truck,
  Heart,
  Bell,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

import DonorLayout from "../../components/DonorLayout";

function DonorDashboard() {

  const navigate = useNavigate();

  // Temporary data
  const donations = [
    {
      medicine: "Paracetamol",
      quantity: "2 strips",
      expiry: "Jun 2027",
      submitted: "2 days ago",
      status: "Accepted",
    },
    {
      medicine: "Cetirizine",
      quantity: "1 strip",
      expiry: "Dec 2027",
      submitted: "1 day ago",
      status: "Pending Verification",
    },
    {
      medicine: "Vitamin C Tablets",
      quantity: "2 bottles",
      expiry: "Mar 2026",
      submitted: "1 week ago",
      status: "Distributed",
    },
    {
      medicine: "Amoxicillin",
      quantity: "3 strips",
      expiry: "Aug 2027",
      submitted: "3 days ago",
      status: "Verified",
    },
  ];

  // Temporary notifications
  const notifications = [
    {
      title: "Hope Diabetes Care accepted your donation.",
      description:
        "Paracetamol · 2 strips — they'll collect it within 48 hours.",
      time: "2 hrs ago",
    },
    {
      title: "Your Amoxicillin donation was verified.",
      description:
        "It is now visible to nearby NGOs and clinics.",
      time: "10 min ago",
    },
  ];

  return (
    <DonorLayout>

      {/* =========================
          HEADER
      ========================= */}

      <section className="dashboard-header">

        <div>

          <p className="eyebrow">
            DASHBOARD
          </p>

          <h1>
            Welcome back, Elisha 
          </h1>

          <p className="header-description">
            Here's what's happening with your donations.
          </p>

        </div>

        <button
          className="donate-button"
          onClick={() => navigate("/donor/donate")}
        >
          + Donate Medicine
        </button>

      </section>


      {/* =========================
          STATISTICS
      ========================= */}

      <section className="stats-grid">

        <StatCard
          number="15"
          label="Total Donations"
          icon={<Heart size={20} />}
        />

        <StatCard
          number="1"
          label="Pending Verification"
          icon={<Clock3 size={20} />}
        />

        <StatCard
          number="3"
          label="Accepted by NGO"
          icon={<CheckCircle2 size={20} />}
        />

        <StatCard
          number="5"
          label="Distributed"
          icon={<Truck size={20} />}
        />

      </section>


      {/* =========================
          TWO COLUMN CONTENT
      ========================= */}

      <section className="dashboard-grid">

        {/* =========================
            RECENT DONATIONS
        ========================= */}

        <div className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                Recent Donations
              </h2>

              <p>
                Your latest medicine donations
              </p>

            </div>

            <button
              className="view-button"
              onClick={() => navigate("/donor/donations")}
            >
              View all
              <ArrowRight size={15} />
            </button>

          </div>


          <div className="donation-list">

            {donations.map((donation, index) => (

              <div
                className="donation-row"
                key={index}
              >

                {/* Medicine icon */}

                <div className="medicine-icon">
                  +
                </div>


                {/* Medicine information */}

                <div className="medicine-info">

                  <strong>
                    {donation.medicine}
                  </strong>

                  <span>
                    {donation.quantity}
                  </span>

                </div>


                {/* Expiry */}

                <div className="donation-expiry">

                  <small>
                    Expires
                  </small>

                  <span>
                    {donation.expiry}
                  </span>

                </div>


                {/* Submitted */}

                <div className="donation-submitted">

                  <small>
                    Submitted
                  </small>

                  <span>
                    {donation.submitted}
                  </span>

                </div>


                {/* Status */}

                <StatusBadge
                  status={donation.status}
                />

              </div>

            ))}

          </div>

        </div>


        {/* =========================
            NOTIFICATIONS
        ========================= */}

        <div className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                Notifications
              </h2>

              <p>
                Latest updates
              </p>

            </div>

            <span className="notification-count">
              3
            </span>

          </div>


          <div className="notification-list">

            {notifications.map(
              (notification, index) => (

                <div
                  className="notification-row"
                  key={index}
                >

                  <div className="notification-icon">
                    <Bell size={17} />
                  </div>


                  <div className="notification-content">

                    <strong>
                      {notification.title}
                    </strong>

                    <p>
                      {notification.description}
                    </p>

                    <small>
                      {notification.time}
                    </small>

                  </div>

                </div>

              )
            )}

          </div>


          <button
            className="notification-view-all"
            onClick={() =>
              navigate("/donor/notifications")
            }
          >
            View all notifications
            <ArrowRight size={15} />
          </button>

        </div>

      </section>


      {/* =========================
          IMPACT CARD
      ========================= */}

      <section className="impact-card">

        <div className="impact-icon">
          <Heart size={24} />
        </div>

        <div>

          <strong>
            12 people
          </strong>

          <span>
            helped by your donations so far
          </span>

        </div>

        <div className="impact-message">
          Every medicine you donate can make a real
          difference.
        </div>

      </section>


      {/* =========================
          STYLES
      ========================= */}

      <style>{`

        /* =====================
           HEADER
        ===================== */

        .dashboard-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 32px;
        }

        .eyebrow {
          color: #a51f48;
          font-size: 11px;
          letter-spacing: 1.4px;
          font-weight: 800;
          margin: 0 0 8px;
        }

        .dashboard-header h1 {
          font-size: 34px;
          margin: 0 0 8px;
          color: #351f29;
          letter-spacing: -0.5px;
        }

        .header-description {
          margin: 0;
          color: #826d76;
          font-size: 14px;
        }

        .donate-button {
          border: none;
          background: #a51f48;
          color: white;
          padding: 13px 21px;
          border-radius: 25px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          font-size: 13px;
        }

        .donate-button:hover {
          background: #8e1c40;
        }


        /* =====================
           STATISTICS
        ===================== */

        .stats-grid {
          display: grid;
          grid-template-columns:
            repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: #fffdfc;
          border: 1px solid #eadfe2;
          border-radius: 17px;
          padding: 22px;
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .stat-number {
          font-size: 31px;
          font-weight: 800;
          color: #3a222d;
        }

        .stat-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-label {
          display: block;
          color: #907b83;
          font-size: 12px;
          margin-top: 7px;
        }


        /* =====================
           CONTENT GRID
        ===================== */

        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.55fr 1fr;
          gap: 20px;
        }

        .dashboard-card {
          background: #fffdfc;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          overflow: hidden;
        }

        .card-header {
          padding: 22px 22px 17px;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          border-bottom: 1px solid #eee4e6;
        }

        .card-header h2 {
          margin: 0 0 5px;
          font-size: 17px;
          color: #38232d;
        }

        .card-header p {
          margin: 0;
          color: #9a858d;
          font-size: 12px;
        }

        .view-button {
          display: flex;
          align-items: center;
          gap: 5px;
          border: none;
          background: transparent;
          color: #a51f48;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
        }


        /* =====================
           DONATIONS
        ===================== */

        .donation-list {
          padding: 0 20px;
        }

        .donation-row {
          display: grid;
          grid-template-columns:
            38px 1.3fr 0.9fr 0.9fr auto;
          align-items: center;
          gap: 12px;
          padding: 15px 0;
          border-bottom: 1px solid #f0e7e9;
        }

        .donation-row:last-child {
          border-bottom: none;
        }

        .medicine-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 21px;
          font-weight: 700;
        }

        .medicine-info strong,
        .medicine-info span,
        .donation-expiry small,
        .donation-expiry span,
        .donation-submitted small,
        .donation-submitted span {
          display: block;
        }

        .medicine-info strong {
          color: #3b252e;
          font-size: 13px;
          margin-bottom: 3px;
        }

        .medicine-info span {
          color: #927d85;
          font-size: 11px;
        }

        .donation-expiry small,
        .donation-submitted small {
          color: #ab969e;
          font-size: 10px;
          margin-bottom: 3px;
        }

        .donation-expiry span,
        .donation-submitted span {
          color: #67535c;
          font-size: 11px;
        }


        /* =====================
           STATUS
        ===================== */

        .status-badge {
          padding: 6px 9px;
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


        /* =====================
           NOTIFICATIONS
        ===================== */

        .notification-count {
          width: 24px;
          height: 24px;
          background: #a51f48;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .notification-list {
          padding: 5px 20px;
        }

        .notification-row {
          display: flex;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid #f0e7e9;
        }

        .notification-icon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notification-content strong {
          display: block;
          color: #46303a;
          font-size: 12px;
          line-height: 1.4;
        }

        .notification-content p {
          margin: 4px 0;
          color: #907b83;
          font-size: 11px;
          line-height: 1.4;
        }

        .notification-content small {
          color: #b09ca3;
          font-size: 10px;
        }

        .notification-view-all {
          width: 100%;
          border: none;
          border-top: 1px solid #eee4e6;
          background: transparent;
          padding: 15px;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }


        /* =====================
           IMPACT
        ===================== */

        .impact-card {
          margin-top: 20px;
          background: #f8e9ed;
          border: 1px solid #edd6dc;
          border-radius: 18px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .impact-icon {
          width: 45px;
          height: 45px;
          border-radius: 13px;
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
          font-size: 19px;
        }

        .impact-card span {
          display: block;
          color: #876f78;
          font-size: 12px;
          margin-top: 2px;
        }

        .impact-message {
          margin-left: auto;
          color: #866d76;
          font-size: 12px;
        }


        /* =====================
           RESPONSIVE
        ===================== */

        @media (max-width: 1150px) {

          .stats-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }

        }


        @media (max-width: 750px) {

          .dashboard-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .dashboard-header h1 {
            font-size: 28px;
          }

          .donation-row {
            grid-template-columns:
              38px 1fr auto;
          }

          .donation-expiry,
          .donation-submitted {
            display: none;
          }

          .impact-card {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .impact-message {
            width: 100%;
            margin-left: 59px;
          }

        }


        @media (max-width: 500px) {

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .donor-main {
            padding-left: 15px;
            padding-right: 15px;
          }

          .dashboard-card {
            border-radius: 14px;
          }

        }

      `}</style>

    </DonorLayout>
  );
}


/* =========================
   STAT CARD
========================= */

interface StatCardProps {
  number: string;
  label: string;
  icon: ReactNode;
}

function StatCard({
  number,
  label,
  icon,
}: StatCardProps) {

  return (
    <div className="stat-card">

      <div className="stat-top">

        <span className="stat-number">
          {number}
        </span>

        <div className="stat-icon">
          {icon}
        </div>

      </div>

      <span className="stat-label">
        {label}
      </span>

    </div>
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
    className += " status-accepted";
  }

  if (status === "Pending Verification") {
    className += " status-pending";
  }

  if (status === "Distributed") {
    className += " status-distributed";
  }

  if (status === "Verified") {
    className += " status-verified";
  }

  return (
    <span className={className}>
      {status}
    </span>
  );
}


export default DonorDashboard;