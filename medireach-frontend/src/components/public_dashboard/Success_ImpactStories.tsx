function Success_ImpactStories() {
  return (
    <>
      <style>{`
        .mr-stories {
          background: #fbf3ef;
          position: relative;
          overflow: hidden;
        }

        .mr-stories::before {
          content: "";
          position: absolute;
          width: 95px;
          height: 95px;
          left: -45px;
          bottom: 30px;
          border-radius: 50%;
          background: #f0dfdc;
        }

        .mr-stories-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 72px 32px 80px;
          position: relative;
          z-index: 1;
        }

        .mr-stories-label {
          display: block;
          color: #a91545;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .mr-stories-heading {
          margin: 0;
          color: #25161c;
          font-size: 27px;
          line-height: 1.1;
          letter-spacing: -1px;
          font-weight: 700;
        }

        .mr-stories-description {
          max-width: 560px;
          margin: 9px 0 27px;
          color: #75666b;
          font-size: 10px;
          line-height: 1.6;
        }

        /* MAIN STORY IMAGE */

        .mr-feature-story {
          position: relative;
          height: 285px;
          overflow: hidden;
          border-radius: 7px;
          background: #d8c6c0;
        }

        .mr-feature-story img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .mr-feature-overlay {
          position: absolute;
          inset: 0;

          display: flex;
          flex-direction: column;
          justify-content: flex-end;

          padding: 22px;

          background: linear-gradient(
            to top,
            rgba(28, 17, 21, 0.72),
            rgba(28, 17, 21, 0.04) 60%
          );
        }

        .mr-feature-overlay span {
          color: #ffffff;
          font-size: 9px;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .mr-feature-overlay strong {
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
        }

        /* STORY CONTENT */

        .mr-story-content {
          display: grid;
          grid-template-columns: 125px 1fr 1fr;
          gap: 12px;
          margin-top: 12px;
        }

        /* SIDE LABEL */

        .mr-story-side {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 18px 15px;

          background: #a91545;
          border-radius: 6px;

          color: #ffffff;
        }

        .mr-story-side-icon {
          width: 28px;
          height: 28px;

          display: flex;
          align-items: center;
          justify-content: center;

          margin-bottom: 15px;

          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;

          font-size: 10px;
        }

        .mr-story-side strong {
          font-size: 10px;
          line-height: 1.35;
        }

        .mr-story-side small {
          margin-top: 6px;
          color: #f6dfe7;
          font-size: 7px;
          line-height: 1.4;
        }

        /* STORY CARD */

        .mr-story-card {
          padding: 18px;

          background: #ffffff;
          border: 1px solid #eaded9;
          border-radius: 6px;

          box-shadow: 0 5px 18px rgba(72, 32, 43, 0.045);
        }

        .mr-story-card-label {
          display: block;
          color: #a91545;
          font-size: 7px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .mr-story-card h3 {
          margin: 0 0 8px;
          color: #342127;
          font-size: 12px;
          line-height: 1.3;
        }

        .mr-story-card p {
          margin: 0;
          color: #74666a;
          font-size: 8px;
          line-height: 1.55;
        }

        .mr-story-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;

          margin-top: 17px;
          padding-top: 11px;

          border-top: 1px solid #f0e7e3;
        }

        .mr-story-card-footer span {
          color: #8a7a7f;
          font-size: 7px;
        }

        .mr-story-card-footer strong {
          color: #a91545;
          font-size: 8px;
        }

        /* SECONDARY STORIES */

        .mr-secondary-stories {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 12px;
        }

        .mr-small-story {
          padding: 15px;
          background: #ffffff;
          border: 1px solid #eaded9;
          border-radius: 6px;
        }

        .mr-small-story h4 {
          margin: 0 0 5px;
          color: #37242b;
          font-size: 9px;
        }

        .mr-small-story p {
          margin: 0;
          color: #796b6f;
          font-size: 7px;
          line-height: 1.5;
        }

        @media (max-width: 800px) {
          .mr-story-content {
            grid-template-columns: 1fr;
          }

          .mr-story-side {
            min-height: 120px;
          }

          .mr-feature-story {
            height: 330px;
          }
        }

        @media (max-width: 500px) {
          .mr-stories-container {
            padding: 55px 20px 65px;
          }

          .mr-stories-heading {
            font-size: 25px;
          }

          .mr-feature-story {
            height: 260px;
          }

          .mr-secondary-stories {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section
        className="mr-stories"
        id="impact"
      >
        <div className="mr-stories-container">

          <span className="mr-stories-label">
            IMPACT STORIES
          </span>

          <h2 className="mr-stories-heading">
            Real medicine. Real people.
          </h2>

          <p className="mr-stories-description">
            Every verified donation represents an opportunity
            to support organizations and communities in need.
          </p>

          {/* FEATURE STORY */}

          <div className="mr-feature-story">

            <img
              src="/impactstoryaction.png"
              alt="MediReach impact story"
            />

            <div className="mr-feature-overlay">

              <span>
                Community Distribution
              </span>

              <strong>
                3,240+ people reached through verified donations
              </strong>

            </div>

          </div>

          {/* STORY INFORMATION */}

          <div className="mr-story-content">

            {/* BURGUNDY SIDE PANEL */}

            <div className="mr-story-side">

              <div className="mr-story-side-icon">
                ↗
              </div>

              <strong>
                From unused medicine
                to meaningful support.
              </strong>

              <small>
                A transparent journey from
                donation to distribution.
              </small>

            </div>

            {/* MAIN STORY */}

            <div className="mr-story-card">

              <span className="mr-story-card-label">
                COMMUNITY STORY
              </span>

              <h3>
                A Healthier Route From Household
                Cabinets to Communities
              </h3>

              <p>
                Medicines that may otherwise remain unused
                can be submitted through MediReach and made
                visible to eligible partner organizations.
              </p>

              <div className="mr-story-card-footer">

                <span>
                  Verified donation journey
                </span>

                <strong>
                  Learn More →
                </strong>

              </div>

            </div>

            {/* IMPACT DETAILS */}

            <div className="mr-story-card">

              <span className="mr-story-card-label">
                PLATFORM IMPACT
              </span>

              <h3>
                Making every contribution count
              </h3>

              <p>
                Transparent records help organizations
                understand available donations and
                document distribution activity.
              </p>

              <div className="mr-story-card-footer">

                <span>
                  Partner network
                </span>

                <strong>
                  86 Organizations
                </strong>

              </div>

            </div>

          </div>

          {/* SECONDARY STORIES */}

          <div className="mr-secondary-stories">

            <div className="mr-small-story">

              <h4>
                Helping organizations respond faster
              </h4>

              <p>
                Partner organizations can discover
                available medicine donations more efficiently.
              </p>

            </div>

            <div className="mr-small-story">

              <h4>
                Transparency at every step
              </h4>

              <p>
                Donation and distribution records create
                greater visibility into platform activity.
              </p>

            </div>

          </div>

        </div>
      </section>
    </>
  );
}

export default Success_ImpactStories;