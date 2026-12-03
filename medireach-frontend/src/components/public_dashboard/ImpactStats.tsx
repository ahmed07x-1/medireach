const stats = [
  {
    value: "12,450+",
    label: "Medicines Donated",
  },
  {
    value: "8,920",
    label: "Medicines Distributed",
  },
  {
    value: "3,240+",
    label: "Patients Helped",
  },
  {
    value: "86",
    label: "NGO & Clinic Partners",
  },
];

function ImpactStats() {
  return (
    <>
      <style>{`
        .mr-impact {
          background: #ffffff;

          border-bottom: 1px solid #eadfe2;
        }

        .mr-impact-container {
          max-width: 1280px;

          margin: 0 auto;

          padding: 72px 40px;
        }

        /* ================= LABEL ================= */

        .mr-impact-label {
          color: #a92d52;

          font-size: 10px;

          font-weight: 700;

          letter-spacing: 1.5px;
        }

        /* ================= HEADING ================= */

        .mr-impact-heading {
          margin: 9px 0 10px;

          color: #3f2931;

          font-size: 38px;

          line-height: 1.15;

          letter-spacing: -1.5px;
        }

        /* ================= DESCRIPTION ================= */

        .mr-impact-description {
          max-width: 570px;

          margin: 0;

          color: #6f6468;

          font-size: 14px;

          line-height: 1.6;
        }

        /* ================= STATS ================= */

        .mr-stats-grid {
          display: grid;

          grid-template-columns: repeat(4, 1fr);

          margin-top: 38px;

          border-top: 1px solid #e8dde0;

          border-bottom: 1px solid #e8dde0;
        }

        .mr-stat {
          min-height: 140px;

          padding: 28px 24px;

          border-right: 1px solid #e8dde0;
        }

        .mr-stat:first-child {
          padding-left: 0;
        }

        .mr-stat:last-child {
          border-right: none;
        }

        .mr-stat-value {
          display: block;

          color: #a92d52;

          font-size: 34px;

          font-weight: 700;

          letter-spacing: -1px;
        }

        .mr-stat-label {
          display: block;

          margin-top: 8px;

          color: #75696e;

          font-size: 12px;
        }

        /* ================= TABLET ================= */

        @media (max-width: 800px) {
          .mr-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .mr-stat:nth-child(2) {
            border-right: none;
          }

          .mr-stat:nth-child(1),
          .mr-stat:nth-child(2) {
            border-bottom: 1px solid #e8dde0;
          }

          .mr-stat:first-child {
            padding-left: 24px;
          }
        }

        /* ================= MOBILE ================= */

        @media (max-width: 500px) {
          .mr-impact-container {
            padding: 55px 20px;
          }

          .mr-impact-heading {
            font-size: 31px;
          }

          .mr-stats-grid {
            grid-template-columns: 1fr;
          }

          .mr-stat,
          .mr-stat:first-child {
            padding: 22px 0;

            border-right: none;

            border-bottom: 1px solid #e8dde0;
          }

          .mr-stat:last-child {
            border-bottom: none;
          }
        }
      `}</style>

      <section
        className="mr-impact"
        id="impact"
      >
        <div className="mr-impact-container">

          <span className="mr-impact-label">
            LIVE PLATFORM IMPACT
          </span>

          <h2 className="mr-impact-heading">
            Making Every Donation Count
          </h2>

          <p className="mr-impact-description">
            Every verified donation helps move unused
            medicine toward communities where it can
            make a difference.
          </p>

          <div className="mr-stats-grid">

            {stats.map((stat) => (
              <div
                className="mr-stat"
                key={stat.label}
              >

                <strong className="mr-stat-value">
                  {stat.value}
                </strong>

                <span className="mr-stat-label">
                  {stat.label}
                </span>

              </div>
            ))}

          </div>

        </div>
      </section>
    </>
  );
}

export default ImpactStats;