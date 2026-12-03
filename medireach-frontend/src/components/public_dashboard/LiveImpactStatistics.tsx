function LevelImpactStatistics() {
  const statistics = [
    {
      value: "12,450+",
      label: "Medicines Donated",
      description: "Unused medicines submitted through the platform",
    },
    {
      value: "8,920",
      label: "Medicines Distributed",
      description: "Verified medicines connected with partner organizations",
    },
    {
      value: "3,240+",
      label: "People Supported",
      description: "Individuals reached through community partners",
    },
    {
      value: "86",
      label: "NGO & Clinic Partners",
      description: "Organizations participating in redistribution",
    },
  ];

  return (
    <>
      <style>{`
        .mr-live-impact {
          background: #fbf3f0;
          border-top: 1px solid #eadbd8;
          border-bottom: 1px solid #eadbd8;
        }

        .mr-live-impact-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 88px 35px;
        }

        .mr-live-impact-header {
          max-width: 720px;
          margin-bottom: 48px;
        }

        .mr-live-impact-label {
          display: inline-block;
          margin-bottom: 13px;

          color: #a51f49;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.6px;
          text-transform: uppercase;
        }

        .mr-live-impact-title {
          margin: 0;

          color: #321c25;
          font-size: clamp(34px, 4vw, 48px);
          line-height: 1.05;
          letter-spacing: -2px;
          font-weight: 700;
        }

        .mr-live-impact-description {
          max-width: 650px;
          margin: 18px 0 0;

          color: #776b6d;
          font-size: 14px;
          line-height: 1.7;
        }

        .mr-live-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;

          margin-top: 21px;
          padding: 7px 11px;

          border: 1px solid #ead1d8;
          border-radius: 20px;

          background: #fffafa;
          color: #8b6570;

          font-size: 10px;
          font-weight: 600;
        }

        .mr-live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #a51f49;
          box-shadow: 0 0 0 4px #f3dce3;
        }

        .mr-impact-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);

          border-top: 1px solid #dfcecb;
          border-bottom: 1px solid #dfcecb;
        }

        .mr-impact-item {
          min-height: 190px;
          padding: 32px 27px;

          border-right: 1px solid #dfcecb;

          transition:
            background 0.25s ease,
            transform 0.25s ease;
        }

        .mr-impact-item:first-child {
          padding-left: 0;
        }

        .mr-impact-item:last-child {
          border-right: none;
        }

        .mr-impact-item:hover {
          background: rgba(255, 255, 255, 0.5);
        }

        .mr-impact-number {
          display: block;

          color: #a51f49;
          font-size: 38px;
          line-height: 1;
          letter-spacing: -1.5px;
          font-weight: 700;
        }

        .mr-impact-name {
          display: block;

          margin-top: 13px;

          color: #39272e;
          font-size: 13px;
          font-weight: 700;
        }

        .mr-impact-item-description {
          display: block;

          max-width: 190px;
          margin-top: 8px;

          color: #817477;
          font-size: 11px;
          line-height: 1.55;
        }

        .mr-impact-bottom {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;

          gap: 25px;

          margin-top: 38px;
          padding: 18px 20px;

          border: 1px solid #e5d0d5;
          border-radius: 8px;

          background: #fffaf8;
        }

        .mr-impact-bottom-text {
          color: #65585c;
          font-size: 11px;
          line-height: 1.6;
        }

        .mr-impact-bottom-text strong {
          color: #3b252d;
        }

        .mr-impact-link {
          color: #a51f49;
          text-decoration: none;

          font-size: 11px;
          font-weight: 700;

          white-space: nowrap;
        }

        .mr-impact-link:hover {
          text-decoration: underline;
        }

        @media (max-width: 900px) {
          .mr-impact-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .mr-impact-item:nth-child(2) {
            border-right: none;
          }

          .mr-impact-item:nth-child(1),
          .mr-impact-item:nth-child(2) {
            border-bottom: 1px solid #dfcecb;
          }

          .mr-impact-item:first-child {
            padding-left: 27px;
          }
        }

        @media (max-width: 600px) {
          .mr-live-impact-container {
            padding: 65px 20px;
          }

          .mr-live-impact-title {
            font-size: 34px;
          }

          .mr-impact-grid {
            grid-template-columns: 1fr;
          }

          .mr-impact-item,
          .mr-impact-item:first-child {
            min-height: auto;
            padding: 27px 0;

            border-right: none;
            border-bottom: 1px solid #dfcecb;
          }

          .mr-impact-item:last-child {
            border-bottom: none;
          }

          .mr-impact-bottom {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section className="mr-live-impact" id="impact">
        <div className="mr-live-impact-container">

          <div className="mr-live-impact-header">

            <span className="mr-live-impact-label">
              Live Platform Impact
            </span>

            <h2 className="mr-live-impact-title">
              Every Donation Creates a Ripple.
            </h2>

            <p className="mr-live-impact-description">
              MediReach brings together medicine donors, NGOs and clinics
              to make better use of safe, unused medicines and help extend
              their reach to communities that need support.
            </p>

            <div className="mr-live-status">
              <span className="mr-live-dot"></span>
              Platform activity
            </div>

          </div>

          <div className="mr-impact-grid">

            {statistics.map((stat) => (
              <div
                className="mr-impact-item"
                key={stat.label}
              >
                <strong className="mr-impact-number">
                  {stat.value}
                </strong>

                <span className="mr-impact-name">
                  {stat.label}
                </span>

                <span className="mr-impact-item-description">
                  {stat.description}
                </span>
              </div>
            ))}

          </div>

          <div className="mr-impact-bottom">

            <div className="mr-impact-bottom-text">
              <strong>Impact is built collectively.</strong>{" "}
              Every verified donation helps organizations identify
              available medicines and coordinate redistribution more
              efficiently.
            </div>

            <a
              href="#where-help-is-reaching"
              className="mr-impact-link"
            >
              Explore where help is reaching →
            </a>

          </div>

        </div>
      </section>
    </>
  );
}

export default LevelImpactStatistics;