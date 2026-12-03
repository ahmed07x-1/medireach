function WhyTrustMediReach() {
  return (
    <>
      <style>{`
        .mr-trust {
          background: #f5e9e3;
          position: relative;
          overflow: hidden;
        }

        .mr-trust-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 70px 32px;
        }

        .mr-trust-header {
          text-align: center;
          max-width: 610px;
          margin: 0 auto;
        }

        .mr-trust-label {
          display: block;
          color: #a91545;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .mr-trust-heading {
          margin: 0;
          color: #26171d;
          font-size: 25px;
          line-height: 1.1;
          letter-spacing: -0.8px;
          font-weight: 700;
        }

        .mr-trust-description {
          margin: 8px auto 35px;
          color: #74666a;
          font-size: 10px;
          line-height: 1.6;
        }

        /* TRUST PILLARS */

        .mr-trust-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 25px;
          position: relative;
        }

        .mr-trust-item {
          text-align: center;
          position: relative;
        }

        .mr-trust-icon {
          width: 27px;
          height: 27px;
          margin: 0 auto 12px;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 50%;

          background: #a91545;
          color: #ffffff;

          font-size: 10px;
          font-weight: 700;

          box-shadow: 0 5px 15px rgba(169, 21, 69, 0.18);
        }

        .mr-trust-item h3 {
          margin: 0 0 6px;
          color: #3a252c;
          font-size: 10px;
          font-weight: 700;
        }

        .mr-trust-item p {
          max-width: 170px;
          margin: 0 auto;
          color: #796b6f;
          font-size: 8px;
          line-height: 1.55;
        }

        /* CONNECTING LINE */

        .mr-trust-line {
          position: absolute;
          left: 12%;
          right: 12%;
          top: 13px;
          height: 1px;
          background: #d9c1c3;
          z-index: 0;
        }

        .mr-trust-item {
          z-index: 1;
        }

        /* TRUST BANNER */

        .mr-trust-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;

          margin-top: 38px;
          padding: 14px 18px;

          background: #a91545;
          border-radius: 6px;

          box-shadow: 0 8px 22px rgba(169, 21, 69, 0.12);
        }

        .mr-trust-banner-left {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .mr-trust-banner-number {
          color: #ffffff;
          font-size: 19px;
          font-weight: 700;
        }

        .mr-trust-banner-text {
          color: #f8e9ee;
          font-size: 8px;
          line-height: 1.45;
        }

        .mr-trust-banner-action {
          padding: 6px 12px;

          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 4px;

          color: #ffffff;
          text-decoration: none;

          font-size: 7px;
          white-space: nowrap;
        }

        .mr-trust-banner-action:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        @media (max-width: 800px) {
          .mr-trust-grid {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 35px;
          }

          .mr-trust-line {
            display: none;
          }
        }

        @media (max-width: 500px) {
          .mr-trust-container {
            padding: 55px 20px;
          }

          .mr-trust-grid {
            grid-template-columns: 1fr 1fr;
            gap: 28px 15px;
          }

          .mr-trust-banner {
            flex-direction: column;
            align-items: flex-start;
          }

          .mr-trust-banner-action {
            align-self: stretch;
            text-align: center;
          }
        }
      `}</style>

      <section
        className="mr-trust"
        id="why-trust-medireach"
      >
        <div className="mr-trust-container">

          <div className="mr-trust-header">

            <span className="mr-trust-label">
              WHY MEDIREACH
            </span>

            <h2 className="mr-trust-heading">
              Why Trust MediReach
            </h2>

            <p className="mr-trust-description">
              Every step is designed to make medicine donation
              more transparent, responsible, and easier to track.
            </p>

          </div>

          <div className="mr-trust-grid">

            <div className="mr-trust-line" />

            {/* 01 */}

            <div className="mr-trust-item">

              <div className="mr-trust-icon">
                ✓
              </div>

              <h3>
                Safe & Secure
              </h3>

              <p>
                Donation information is handled through
                a secure platform.
              </p>

            </div>

            {/* 02 */}

            <div className="mr-trust-item">

              <div className="mr-trust-icon">
                ✓
              </div>

              <h3>
                Verified
              </h3>

              <p>
                Medicine information and expiry details
                are checked before redistribution.
              </p>

            </div>

            {/* 03 */}

            <div className="mr-trust-item">

              <div className="mr-trust-icon">
                ↗
              </div>

              <h3>
                Transparent
              </h3>

              <p>
                Track donation activity from submission
                through distribution.
              </p>

            </div>

            {/* 04 */}

            <div className="mr-trust-item">

              <div className="mr-trust-icon">
                ●
              </div>

              <h3>
                Trusted Partners
              </h3>

              <p>
                Connect with eligible NGOs and clinics
                participating in the platform.
              </p>

            </div>

          </div>

          <div className="mr-trust-banner">

            <div className="mr-trust-banner-left">

              <strong className="mr-trust-banner-number">
                100%
              </strong>

              <span className="mr-trust-banner-text">
                Focused on responsible medicine handling,
                transparent processes, and community impact.
              </span>

            </div>

            <a
              href="#how-it-works"
              className="mr-trust-banner-action"
            >
              See how it works →
            </a>

          </div>

        </div>
      </section>
    </>
  );
}

export default WhyTrustMediReach;