import React from "react";
import {
  Users,
  Building2,
  Clock,
  PackageCheck,
  HeartHandshake,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { API_BASE_URL } from "../../config/api";

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  interface PendingNgo {
    id: number;
    name: string;
    email: string;
    location: string | null;
    status: string;
  }

  interface DashboardData {
    adminName: string;
    totalUsers: number;
    activeNgos: number;
    pendingApprovals: number;
    totalDonations: number;
    distributed: number;
    flaggedDonations: number;
    pendingNgos: PendingNgo[];
  }

  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadDashboard = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Your session has expired. Please login again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          throw new Error("Your session has expired. Please login again.");
        }

        if (response.status === 403) {
          throw new Error("You do not have administrator access.");
        }

        if (!response.ok) {
          const message = await response.text();
          throw new Error(
            message || `Failed to load dashboard (${response.status})`
          );
        }

        const data = (await response.json()) as DashboardData;
        setDashboard(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load the admin dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const stats = [
    {
      title: "Total Users",
      value: dashboard?.totalUsers ?? 0,
      icon: Users,
    },
    {
      title: "Active NGOs",
      value: dashboard?.activeNgos ?? 0,
      icon: Building2,
    },
    {
      title: "Pending Approvals",
      value: dashboard?.pendingApprovals ?? 0,
      icon: Clock,
    },
    {
      title: "Total Donations",
      value: dashboard?.totalDonations ?? 0,
      icon: PackageCheck,
    },
    {
      title: "Distributed",
      value: dashboard?.distributed ?? 0,
      icon: HeartHandshake,
    },
  ];

  return (
    <AdminLayout>
      <div className="admin-dashboard">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <p className="eyebrow">ADMIN CONTROL CENTER</p>

            <h1>Admin Dashboard</h1>

            <p className="subtitle">
              Monitor MediReach activity and keep the
              donation network healthy.
            </p>
          </div>

          <div className="admin-status">
            <span className="status-dot"></span>
            {loading ? "Loading..." : error ? "Connection Issue" : "Platform Healthy"}
          </div>
        </div>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* Welcome Card */}
        <section className="welcome-card">

          <div>
            <span className="welcome-label">
              Welcome back
            </span>

            <h2>{dashboard?.adminName || "Admin"} 👋</h2>

            <p>
              You have{" "}
              <strong>{dashboard?.pendingApprovals ?? 0} NGOs waiting for approval</strong>.
              Review registrations and monitor today's
              donation activity.
            </p>
          </div>

          <button
            onClick={() =>
              navigate("/admin/ngo-approvals")
            }
          >
            Review Approvals
            <ArrowRight size={16} />
          </button>

        </section>

        {/* Stats */}
        <section className="stats-grid">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>

                <div className="stat-icon">
                  <Icon size={18} />
                </div>

                <div>
                  <span>{stat.title}</span>
                  <strong>{stat.value.toLocaleString("en-IN")}</strong>
                </div>

              </div>
            );
          })}

        </section>

        {/* Main Grid */}
        <div className="dashboard-grid">

          {/* NGO Approvals */}
          <section className="panel">

            <div className="panel-header">

              <div>
                <h3>Pending NGO Approvals</h3>

                <p>
                  New registrations waiting for review
                </p>
              </div>

              <button
                className="view-all"
                onClick={() =>
                  navigate("/admin/ngo-approvals")
                }
              >
                View All
                <ArrowRight size={14} />
              </button>

            </div>

            <div className="ngo-list">

              {loading ? (
                <div className="empty-state">
                  Loading pending NGO registrations...
                </div>
              ) : dashboard?.pendingNgos.length ? (
                dashboard.pendingNgos.map((ngo) => (
                  <div
                    className="ngo-row"
                    key={ngo.id}
                  >

                    <div className="ngo-avatar">
                      <Building2 size={17} />
                    </div>

                    <div className="ngo-info">
                      <strong>{ngo.name}</strong>

                      <span>{ngo.email}</span>

                      <small>
                        {ngo.location || "Location not provided"}
                      </small>
                    </div>

                    <div className="ngo-actions">

                      <button className="approve-btn">
                        <CheckCircle size={14} />
                        Approve
                      </button>

                      <button className="reject-btn">
                        <XCircle size={14} />
                        Reject
                      </button>

                    </div>

                  </div>
                ))
              ) : (
                <div className="empty-state">
                  No pending NGO registrations.
                </div>
              )}

            </div>

          </section>

          {/* Flagged Donations */}
          <section className="panel flagged-panel">

            <div className="panel-header">

              <div>
                <h3>Flagged for Review</h3>

                <p>
                  Donations requiring attention
                </p>
              </div>

              <AlertTriangle
                size={19}
                className="warning-icon"
              />

            </div>

            <div className="flagged-content">

              <div className="flagged-number">
                {dashboard?.flaggedDonations ?? 0}
              </div>

              <h4>Donations awaiting verification</h4>

              <p>
                These donations are currently waiting for
                verification in the donation workflow.
              </p>

              <button
                onClick={() =>
                  navigate("/admin/reports")
                }
              >
                View Report
                <ArrowRight size={14} />
              </button>

            </div>

          </section>

        </div>

        {/* Impact Section */}
        <section className="impact-card">

          <div className="impact-icon">
            <HeartHandshake size={22} />
          </div>

          <div className="impact-text">
            <span>MEDIREACH IMPACT</span>

            <strong>
              {dashboard?.distributed ?? 0} medicines distributed
            </strong>

            <p>
              Every verified and distributed donation
              contributes to reducing medicine wastage.
            </p>
          </div>

          <div className="impact-number">
            {(dashboard?.distributed ?? 0).toLocaleString("en-IN")}
          </div>

        </section>

      </div>

      <style>{`

        .admin-dashboard {
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 22px;
        }

        .eyebrow {
          margin: 0 0 6px;
          color: #a92d52;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.12em;
        }

        .dashboard-header h1 {
          margin: 0;
          color: #3f2931;
          font-size: 25px;
          font-weight: 800;
        }

        .subtitle {
          margin: 6px 0 0;
          color: #8f7b83;
          font-size: 11px;
        }

        .admin-status {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          border-radius: 20px;
          background: #f0faf4;
          color: #39825b;
          font-size: 9px;
          font-weight: 750;
          white-space: nowrap;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf73;
        }

        .welcome-card {
          background: linear-gradient(
            135deg,
            #a92d52,
            #c34c70
          );
          color: white;
          border-radius: 14px;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 20px;
        }

        .welcome-label {
          font-size: 9px;
          opacity: 0.8;
        }

        .welcome-card h2 {
          margin: 4px 0 6px;
          font-size: 21px;
        }

        .welcome-card p {
          margin: 0;
          max-width: 650px;
          font-size: 10px;
          line-height: 1.6;
          opacity: 0.9;
        }

        .welcome-card button {
          border: none;
          background: white;
          color: #a92d52;
          padding: 10px 14px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 9px;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .stat-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 15px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .stat-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-card span {
          display: block;
          color: #9b888f;
          font-size: 8px;
          margin-bottom: 3px;
        }

        .stat-card strong {
          display: block;
          color: #3f2931;
          font-size: 17px;
          font-weight: 800;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.7fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }

        .panel {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 12px;
          overflow: hidden;
        }

        .panel-header {
          padding: 17px 18px;
          border-bottom: 1px solid #f0e7e9;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .panel-header h3 {
          margin: 0;
          font-size: 12px;
          color: #3f2931;
        }

        .panel-header p {
          margin: 4px 0 0;
          font-size: 8px;
          color: #9b888f;
        }

        .view-all {
          border: none;
          background: transparent;
          color: #a92d52;
          font-size: 8px;
          font-weight: 750;
          display: flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }

        .ngo-row {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 14px 18px;
          border-bottom: 1px solid #f4edef;
        }

        .ngo-row:last-child {
          border-bottom: none;
        }

        .ngo-avatar {
          width: 35px;
          height: 35px;
          border-radius: 9px;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ngo-info {
          flex: 1;
          min-width: 0;
        }

        .ngo-info strong {
          display: block;
          color: #3f2931;
          font-size: 9px;
        }

        .ngo-info span {
          display: block;
          color: #8f7b83;
          font-size: 8px;
          margin-top: 2px;
        }

        .ngo-info small {
          display: block;
          color: #aa9aa0;
          font-size: 7px;
          margin-top: 3px;
        }

        .ngo-actions {
          display: flex;
          gap: 5px;
        }

        .approve-btn,
        .reject-btn {
          border-radius: 6px;
          padding: 6px 8px;
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 7px;
          font-weight: 700;
          cursor: pointer;
        }

        .approve-btn {
          border: 1px solid #d6ecde;
          background: #f0faf4;
          color: #39825b;
        }

        .reject-btn {
          border: 1px solid #f0d9de;
          background: #fff7f8;
          color: #b14a60;
        }

        .flagged-panel {
          display: flex;
          flex-direction: column;
        }

        .warning-icon {
          color: #c47b30;
        }

        .flagged-content {
          flex: 1;
          padding: 25px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .flagged-number {
          font-size: 36px;
          font-weight: 850;
          color: #a92d52;
        }

        .flagged-content h4 {
          margin: 3px 0 7px;
          color: #3f2931;
          font-size: 12px;
        }

        .flagged-content p {
          max-width: 250px;
          margin: 0 0 15px;
          color: #8f7b83;
          font-size: 8px;
          line-height: 1.6;
        }

        .flagged-content button {
          border: 1px solid #eadfe2;
          background: white;
          color: #a92d52;
          border-radius: 7px;
          padding: 7px 11px;
          font-size: 8px;
          font-weight: 750;
          display: flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
        }

        .impact-card {
          background: #fff7f9;
          border: 1px solid #f1dce2;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .impact-icon {
          width: 43px;
          height: 43px;
          border-radius: 11px;
          background: #f9e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .impact-text {
          flex: 1;
        }

        .impact-text span {
          display: block;
          color: #a92d52;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.1em;
        }

        .impact-text strong {
          display: block;
          margin-top: 3px;
          font-size: 13px;
          color: #3f2931;
        }

        .impact-text p {
          margin: 3px 0 0;
          color: #8f7b83;
          font-size: 8px;
        }

        .impact-number {
          color: #a92d52;
          font-size: 27px;
          font-weight: 850;
        }

        .dashboard-error {
          margin-bottom: 20px;
          padding: 10px 14px;
          border: 1px solid #f0d9de;
          border-radius: 8px;
          background: #fff7f8;
          color: #b14a60;
          font-size: 9px;
        }

        .empty-state {
          padding: 28px 18px;
          text-align: center;
          color: #9b888f;
          font-size: 9px;
        }

        @media (max-width: 1100px) {

          .stats-grid {
            grid-template-columns: repeat(3, 1fr);
          }

        }

        @media (max-width: 850px) {

          .admin-dashboard {
            padding: 20px 15px;
          }

          .dashboard-header {
            flex-direction: column;
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 600px) {

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .welcome-card {
            flex-direction: column;
            align-items: flex-start;
          }

          .ngo-row {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .ngo-actions {
            width: 100%;
            margin-left: 46px;
          }

          .impact-number {
            display: none;
          }

        }

      `}</style>
    </AdminLayout>
  );
};

export default AdminDashboard;