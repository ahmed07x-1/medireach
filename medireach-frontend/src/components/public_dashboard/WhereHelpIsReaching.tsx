function WhereHelpIsReaching() {
  return (
    <>
      <style>{`
        .mr-where {
          background: #fbf3ef;
          position: relative;
          overflow: hidden;
        }

        .mr-where::after {
          content: "";
          position: absolute;
          width: 115px;
          height: 115px;
          right: -20px;
          top: -45px;
          border-radius: 50%;
          background: #f0dfe0;
        }

        .mr-where-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 72px 32px 70px;
          position: relative;
          z-index: 1;
        }

        .mr-section-label {
          display: block;
          color: #a91545;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .mr-where-heading {
          margin: 0;
          color: #24151b;
          font-size: 27px;
          line-height: 1.1;
          letter-spacing: -1px;
          font-weight: 700;
        }

        .mr-where-description {
          max-width: 560px;
          margin: 9px 0 28px;
          color: #74666a;
          font-size: 11px;
          line-height: 1.6;
        }

        /* STATISTICS */

        .mr-where-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 28px;
          margin-bottom: 28px;
        }

        .mr-where-stat-value {
          display: block;
          color: #a91545;
          font-size: 21px;
          font-weight: 700;
          line-height: 1;
          margin-bottom: 5px;
        }

        .mr-where-stat-label {
          color: #796b6f;
          font-size: 8px;
          line-height: 1.3;
        }

        /* MAIN CONTENT */

        .mr-where-content {
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 18px;
          align-items: stretch;
        }

        .mr-location-image {
          position: relative;
          min-height: 275px;
          overflow: hidden;
          border-radius: 7px;
          background: #e7d8d3;
        }

        .mr-location-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .mr-location-overlay {
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 14px;
          padding: 10px 12px;
          background: rgba(42, 23, 29, 0.72);
          border-radius: 5px;
          backdrop-filter: blur(5px);
        }

        .mr-location-overlay strong {
          display: block;
          color: #ffffff;
          font-size: 10px;
          margin-bottom: 3px;
        }

        .mr-location-overlay span {
          color: #f5e9e9;
          font-size: 8px;
        }

        /* RIGHT PANEL */

        .mr-location-panel {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .mr-location-summary {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .mr-location-card {
          padding: 17px;
          background: #ffffff;
          border: 1px solid #eaded9;
          border-radius: 6px;
          box-shadow: 0 4px 15px rgba(72, 32, 43, 0.04);
        }

        .mr-location-card-value {
          display: block;
          color: #a91545;
          font-size: 17px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .mr-location-card-label {
          color: #776a6d;
          font-size: 8px;
        }

        .mr-location-breakdown {
          flex: 1;
          padding: 16px;
          background: #ffffff;
          border: 1px solid #eaded9;
          border-radius: 6px;
          box-shadow: 0 4px 15px rgba(72, 32, 43, 0.04);
        }

        .mr-breakdown-title {
          margin: 0 0 13px;
          color: #342127;
          font-size: 10px;
          font-weight: 700;
        }

        .mr-breakdown-row {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 12px;
          padding: 9px 0;
          border-bottom: 1px solid #f0e7e3;
        }

        .mr-breakdown-row:last-child {
          border-bottom: none;
        }

        .mr-breakdown-name {
          color: #66585d;
          font-size: 8px;
        }

        .mr-breakdown-value {
          color: #a91545;
          font-size: 8px;
          font-weight: 700;
        }

        /* TAGS */

        .mr-location-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 20px;
        }

        .mr-location-tag {
          padding: 5px 9px;
          background: #ffffff;
          border: 1px solid #e4d6d2;
          border-radius: 20px;
          color: #76666b;
          font-size: 7px;
        }

        .mr-location-tag.active {
          background: #a91545;
          border-color: #a91545;
          color: #ffffff;
        }

        @media (max-width: 800px) {
          .mr-where-stats {
            grid-template-columns: repeat(2, 1fr);
            gap: 22px;
          }

          .mr-where-content {
            grid-template-columns: 1fr;
          }

          .mr-location-image {
            min-height: 330px;
          }
        }

        @media (max-width: 500px) {
          .mr-where-container {
            padding: 55px 20px;
          }

          .mr-where-heading {
            font-size: 25px;
          }

          .mr-where-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .mr-location-summary {
            grid-template-columns: 1fr 1fr;
          }

          .mr-location-image {
            min-height: 260px;
          }
        }
      `}</style>

      <section
        className="mr-where"
        id="where-help-is-reaching"
      >
        <div className="mr-where-container">

          <span className="mr-section-label">
            WHERE HELP IS REACHING
          </span>

          <h2 className="mr-where-heading">
            From verified donations to communities in need.
          </h2>

          <p className="mr-where-description">
            MediReach helps connect available medicines with trusted
            organizations serving communities where support is needed most.
          </p>

          {/* STATISTICS */}

          <div className="mr-where-stats">

            <div>
              <strong className="mr-where-stat-value">
                24
              </strong>
              <span className="mr-where-stat-label">
                Active Communities
              </span>
            </div>

            <div>
              <strong className="mr-where-stat-value">
                9
              </strong>
              <span className="mr-where-stat-label">
                Distribution Regions
              </span>
            </div>

            <div>
              <strong className="mr-where-stat-value">
                86
              </strong>
              <span className="mr-where-stat-label">
                Partner Organizations
              </span>
            </div>

            <div>
              <strong className="mr-where-stat-value">
                3,240+
              </strong>
              <span className="mr-where-stat-label">
                People Reached
              </span>
            </div>

          </div>

          <div className="mr-where-content">

            {/* IMAGE */}

            <div className="mr-location-image">

              <img
                src="/WherehelpReaches.png"
                alt="MediReach community distribution"
              />

              <div className="mr-location-overlay">
                <strong>
                  Medicine distribution in local communities
                </strong>

                <span>
                  Connecting verified donations with partner organizations
                </span>
              </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="mr-location-panel">

              <div className="mr-location-summary">

                <div className="mr-location-card">
                  <strong className="mr-location-card-value">
                    36 hrs
                  </strong>

                  <span className="mr-location-card-label">
                    Average response time
                  </span>
                </div>

                <div className="mr-location-card">
                  <strong className="mr-location-card-value">
                    +640
                  </strong>

                  <span className="mr-location-card-label">
                    Recent distributions
                  </span>
                </div>

              </div>

              <div className="mr-location-breakdown">

                <h3 className="mr-breakdown-title">
                  Community distribution overview
                </h3>

                <div className="mr-breakdown-row">
                  <span className="mr-breakdown-name">
                    Community Clinics
                  </span>

                  <span className="mr-breakdown-value">
                    42%
                  </span>
                </div>

                <div className="mr-breakdown-row">
                  <span className="mr-breakdown-name">
                    NGO Programs
                  </span>

                  <span className="mr-breakdown-value">
                    31%
                  </span>
                </div>

                <div className="mr-breakdown-row">
                  <span className="mr-breakdown-name">
                    Community Health Centers
                  </span>

                  <span className="mr-breakdown-value">
                    19%
                  </span>
                </div>

                <div className="mr-breakdown-row">
                  <span className="mr-breakdown-name">
                    Other Partner Programs
                  </span>

                  <span className="mr-breakdown-value">
                    8%
                  </span>
                </div>

              </div>

            </div>

          </div>

          <div className="mr-location-tags">
            <span className="mr-location-tag active">
              All
            </span>

            <span className="mr-location-tag">
              Community Clinics
            </span>

            <span className="mr-location-tag">
              NGOs
            </span>

            <span className="mr-location-tag">
              Health Centers
            </span>

            <span className="mr-location-tag">
              Rural Programs
            </span>

            <span className="mr-location-tag">
              Urban Programs
            </span>
          </div>

        </div>
      </section>
    </>
  );
}

export default WhereHelpIsReaching;