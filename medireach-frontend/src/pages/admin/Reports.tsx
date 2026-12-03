import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Download,
  FileText,
  Package,
  CheckCircle2,
  XCircle,
  Clock3,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";

interface WeeklyData {
  week: string;
  donations: number;
  matched: number;
}

interface CategoryData {
  name: string;
  percentage: number;
}

const Reports: React.FC = () => {
  const navigate = useNavigate();

  const [period, setPeriod] = useState("Last 30 days");

  const weeklyData: WeeklyData[] = [
    {
      week: "Week 1",
      donations: 132,
      matched: 118,
    },
    {
      week: "Week 2",
      donations: 148,
      matched: 134,
    },
    {
      week: "Week 3",
      donations: 156,
      matched: 141,
    },
    {
      week: "Week 4",
      donations: 176,
      matched: 155,
    },
  ];

  const categories: CategoryData[] = [
    {
      name: "Pain Relief",
      percentage: 28,
    },
    {
      name: "Cold & Flu",
      percentage: 22,
    },
    {
      name: "Antibiotics",
      percentage: 18,
    },
    {
      name: "Diabetes Care",
      percentage: 14,
    },
    {
      name: "Other",
      percentage: 18,
    },
  ];

  const totalDonations = useMemo(
    () =>
      weeklyData.reduce(
        (total, item) => total + item.donations,
        0
      ),
    [weeklyData]
  );

  const exportCSV = () => {
    const rows = [
      [
        "Week",
        "Donations Submitted",
        "Successfully Matched",
      ],
      ...weeklyData.map((item) => [
        item.week,
        item.donations.toString(),
        item.matched.toString(),
      ]),
    ];

    const categoryRows = [
      [],
      ["Top Categories", "Percentage"],
      ...categories.map((category) => [
        category.name,
        `${category.percentage}%`,
      ]),
    ];

    const csvContent = [
      ...rows,
      ...categoryRows,
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "medireach-report.csv";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="reports-page">

        {/* HEADER */}
        <div className="page-header">

          <div>

            <button
              className="back-button"
              onClick={() =>
                navigate("/admin/dashboard")
              }
            >
              <ArrowLeft size={14} />
              Dashboard
            </button>

            <p className="eyebrow">
              ADMIN ANALYTICS
            </p>

            <h1>Reports</h1>

            <p className="subtitle">
              View aggregate donation and
              distribution activity across MediReach.
            </p>

          </div>

          <div className="header-actions">

            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
            >
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 90 days</option>
            </select>

            <button
              className="export-button"
              onClick={exportCSV}
            >
              <Download size={14} />
              Export CSV
            </button>

          </div>

        </div>

        {/* SUMMARY CARDS */}
        <div className="summary-grid">

          <div className="summary-card">

            <div className="summary-icon">
              <Package size={18} />
            </div>

            <div>
              <span>Donations Submitted</span>
              <strong>612</strong>
              <small>
                +12% from previous period
              </small>
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-icon">
              <CheckCircle2 size={18} />
            </div>

            <div>
              <span>Successfully Matched</span>
              <strong>548</strong>
              <small>
                89.5% match success rate
              </small>
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-icon">
              <XCircle size={18} />
            </div>

            <div>
              <span>Rejected by Verifier</span>
              <strong>31</strong>
              <small>
                5.1% of submitted donations
              </small>
            </div>

          </div>

          <div className="summary-card">

            <div className="summary-icon">
              <Clock3 size={18} />
            </div>

            <div>
              <span>Avg. Time to Distribution</span>
              <strong>2.3 days</strong>
              <small>
                From acceptance to distribution
              </small>
            </div>

          </div>

        </div>

        {/* CHART + CATEGORY */}
        <div className="analytics-grid">

          {/* WEEKLY ACTIVITY */}
          <div className="panel weekly-panel">

            <div className="panel-header">

              <div>
                <p className="panel-label">
                  ACTIVITY
                </p>

                <h2>Donations by Week</h2>
              </div>

              <BarChart3 size={19} />

            </div>

            <div className="chart">

              {weeklyData.map((item) => {

                const maxValue = Math.max(
                  ...weeklyData.map(
                    (data) => data.donations
                  )
                );

                const height =
                  (item.donations / maxValue) *
                  100;

                return (
                  <div
                    className="bar-column"
                    key={item.week}
                  >

                    <div className="bar-value">
                      {item.donations}
                    </div>

                    <div className="bar-area">

                      <div
                        className="bar"
                        style={{
                          height: `${height}%`,
                        }}
                        title={`${item.donations} donations`}
                      />

                    </div>

                    <span>
                      {item.week}
                    </span>

                  </div>
                );
              })}

            </div>

            <div className="chart-legend">

              <span>
                <i className="legend-dot" />
                Donations Submitted
              </span>

              <span>
                <i className="legend-line" />
                Total: {totalDonations}
              </span>

            </div>

          </div>

          {/* TOP CATEGORIES */}
          <div className="panel category-panel">

            <div className="panel-header">

              <div>
                <p className="panel-label">
                  MEDICINE DISTRIBUTION
                </p>

                <h2>Top Categories</h2>
              </div>

              <FileText size={18} />

            </div>

            <div className="category-list">

              {categories.map((category) => (
                <div
                  className="category-item"
                  key={category.name}
                >

                  <div className="category-top">

                    <span>
                      {category.name}
                    </span>

                    <strong>
                      {category.percentage}%
                    </strong>

                  </div>

                  <div className="progress-track">

                    <div
                      className="progress-fill"
                      style={{
                        width: `${category.percentage}%`,
                      }}
                    />

                  </div>

                </div>
              ))}

            </div>

          </div>

        </div>

        {/* REPORT INSIGHT */}
        <div className="insight-card">

          <div className="insight-icon">
            <BarChart3 size={19} />
          </div>

          <div>

            <p className="insight-title">
              Platform Insight
            </p>

            <p className="insight-text">
              Pain Relief medicines currently make up
              the largest category of donations, while
              the overall matching rate remains strong.
              Continue monitoring rejected and
              near-expiry donations to maintain safe
              redistribution.
            </p>

          </div>

        </div>

      </div>

      <style>{`

        .reports-page {
          max-width: 1400px;
          margin: 0 auto;
          padding: 30px;
        }

        /* =========================
           HEADER
        ========================= */

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 24px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 0;
          margin-bottom: 12px;
          font-family: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .eyebrow {
          margin: 0 0 6px;
          color: #a92d52;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.12em;
        }

        .page-header h1 {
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

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .header-actions select {
          height: 34px;
          padding: 0 10px;
          border: 1px solid #eadfe2;
          border-radius: 8px;
          background: white;
          color: #5e4b53;
          font-family: inherit;
          font-size: 8px;
          outline: none;
        }

        .export-button {
          height: 34px;
          padding: 0 12px;
          border: none;
          border-radius: 8px;
          background: #a92d52;
          color: white;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 8px;
          font-weight: 700;
          cursor: pointer;
        }

        .export-button:hover {
          background: #8f2444;
        }

        /* =========================
           SUMMARY
        ========================= */

        .summary-grid {
          display: grid;
          grid-template-columns:
            repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 14px;
        }

        .summary-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 16px;
          display: flex;
          gap: 11px;
          align-items: flex-start;
        }

        .summary-icon {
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

        .summary-card span {
          display: block;
          color: #927e86;
          font-size: 7px;
          font-weight: 700;
        }

        .summary-card strong {
          display: block;
          color: #3f2931;
          font-size: 20px;
          margin-top: 3px;
        }

        .summary-card small {
          display: block;
          color: #a8959d;
          font-size: 6.5px;
          margin-top: 3px;
        }

        /* =========================
           ANALYTICS
        ========================= */

        .analytics-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }

        .panel {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 11px;
          padding: 18px;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .panel-header svg {
          color: #a92d52;
        }

        .panel-label {
          margin: 0 0 4px;
          color: #a92d52;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .panel h2 {
          margin: 0;
          color: #3f2931;
          font-size: 14px;
          font-weight: 800;
        }

        /* =========================
           BAR CHART
        ========================= */

        .chart {
          height: 220px;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 18px;
          border-bottom: 1px solid #eadfe2;
          padding: 0 15px;
        }

        .bar-column {
          height: 100%;
          flex: 1;
          max-width: 80px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
        }

        .bar-value {
          color: #6f5d65;
          font-size: 8px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .bar-area {
          width: 100%;
          height: 170px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .bar {
          width: 38px;
          min-height: 8px;
          border-radius: 6px 6px 0 0;
          background: #a92d52;
          transition: height 0.3s ease;
        }

        .bar-column > span {
          color: #9b888f;
          font-size: 7px;
          margin-top: 8px;
        }

        .chart-legend {
          display: flex;
          justify-content: space-between;
          margin-top: 13px;
          color: #9b888f;
          font-size: 7px;
        }

        .chart-legend span {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .legend-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #a92d52;
        }

        .legend-line {
          width: 15px;
          height: 2px;
          background: #c6b8be;
        }

        /* =========================
           CATEGORIES
        ========================= */

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .category-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 7px;
        }

        .category-top span {
          color: #6f5d65;
          font-size: 8px;
          font-weight: 600;
        }

        .category-top strong {
          color: #3f2931;
          font-size: 8px;
        }

        .progress-track {
          width: 100%;
          height: 7px;
          background: #f1e9eb;
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: #a92d52;
          border-radius: 10px;
        }

        /* =========================
           INSIGHT
        ========================= */

        .insight-card {
          background: #fff7f9;
          border: 1px solid #f1dce2;
          border-radius: 11px;
          padding: 16px;
          display: flex;
          align-items: flex-start;
          gap: 11px;
        }

        .insight-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: white;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .insight-title {
          margin: 0 0 4px;
          color: #3f2931;
          font-size: 9px;
          font-weight: 800;
        }

        .insight-text {
          margin: 0;
          color: #806d75;
          font-size: 8px;
          line-height: 1.6;
        }

        /* =========================
           RESPONSIVE
        ========================= */

        @media (max-width: 1000px) {

          .summary-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .analytics-grid {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 700px) {

          .reports-page {
            padding: 20px 15px;
          }

          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions select {
            flex: 1;
          }

          .export-button {
            flex-shrink: 0;
          }

          .summary-grid {
            grid-template-columns: 1fr;
          }

          .chart {
            padding: 0 5px;
            gap: 8px;
          }

          .bar {
            width: 28px;
          }

          .chart-legend {
            flex-direction: column;
            gap: 7px;
          }

        }

      `}</style>
    </AdminLayout>
  );
};

export default Reports;