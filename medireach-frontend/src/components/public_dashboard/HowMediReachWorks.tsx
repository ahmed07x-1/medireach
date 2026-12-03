function HowMediReachWorks() {
  const steps = [
    {
      number: "01",
      title: "Donate",
      description:
        "Submit details about safe, unused and non-expired medicines through the MediReach platform.",
      detail: "Medicine details • Quantity • Expiry information",
    },
    {
      number: "02",
      title: "Verify",
      description:
        "Submitted medicine information is reviewed to help ensure that donations meet the platform's safety and eligibility requirements.",
      detail: "Information review • Expiry check • Validation",
    },
    {
      number: "03",
      title: "Connect",
      description:
        "Verified medicines become visible to eligible NGOs and clinics that can request available donations.",
      detail: "Demand matching • Organization requests • Coordination",
    },
    {
      number: "04",
      title: "Distribute",
      description:
        "Partner organizations coordinate collection and redistribution while recording the outcome on the platform.",
      detail: "Collection • Redistribution • Impact tracking",
    },
  ];

  return (
    <>
      <style>{`
        .mr-how {
          background: #fffaf8;
          border-bottom: 1px solid #eadbd8;
        }

        .mr-how-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 92px 35px;
        }

        .mr-how-header {
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          align-items: end;

          gap: 60px;
          margin-bottom: 58px;
        }

        .mr-how-label {
          display: inline-block;

          margin-bottom: 13px;

          color: #a51f49;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.6px;
          text-transform: uppercase;
        }

        .mr-how-title {
          margin: 0;

          color: #351f27;
          font-size: clamp(35px, 4vw, 48px);
          line-height: 1.05;
          letter-spacing: -2px;
        }

        .mr-how-intro {
          max-width: 570px;
          margin: 0;

          color: #74696c;
          font-size: 14px;
          line-height: 1.75;
        }

        .mr-process-line {
          position: relative;

          display: grid;
          grid-template-columns: repeat(4, 1fr);

          margin-top: 20px;
        }

        .mr-process-line::before {
          content: "";

          position: absolute;

          top: 20px;
          left: 10%;
          right: 10%;

          height: 1px;

          background: #d8b8c1;
        }

        .mr-step {
          position: relative;

          padding: 0 24px;
          z-index: 1;
        }

        .mr-step:first-child {
          padding-left: 0;
        }

        .mr-step:last-child {
          padding-right: 0;
        }

        .mr-step-number {
          width: 40px;
          height: 40px;

          display: flex;
          align-items: center;
          justify-content: center;

          margin-bottom: 25px;

          border: 1px solid #d8a8b7;
          border-radius: 50%;

          background: #fffaf8;
          color: #a51f49;

          font-size: 11px;
          font-weight: 700;
        }

        .mr-step-title {
          margin: 0;

          color: #38242b;
          font-size: 19px;
          font-weight: 700;
        }

        .mr-step-description {
          margin: 11px 0 0;

          color: #756a6d;
          font-size: 12px;
          line-height: 1.7;
        }

        .mr-step-detail {
          display: block;

          margin-top: 18px;

          color: #a51f49;

          font-size: 9px;
          line-height: 1.5;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-transform: uppercase;
        }

        .mr-flow-summary {
          display: flex;
          align-items: center;
          justify-content: center;

          margin-top: 62px;
          padding: 20px;

          border: 1px solid #e4cdd2;
          border-radius: 8px;

          background: #f8eeeb;

          color: #563b43;

          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.7px;
        }

        .mr-flow-summary span {
          color: #a51f49;
          margin: 0 16px;
          font-size: 15px;
        }

        .mr-how-note {
          max-width: 720px;

          margin: 28px auto 0;

          text-align: center;

          color: #817579;

          font-size: 11px;
          line-height: 1.6;
        }

        @media (max-width: 850px) {
          .mr-how-header {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .mr-process-line {
            grid-template-columns: repeat(2, 1fr);
            gap: 45px 20px;
          }

          .mr-process-line::before {
            display: none;
          }

          .mr-step,
          .mr-step:first-child,
          .mr-step:last-child {
            padding: 0;
          }
        }

        @media (max-width: 550px) {
          .mr-how-container {
            padding: 65px 20px;
          }

          .mr-how-title {
            font-size: 34px;
          }

          .mr-process-line {
            grid-template-columns: 1fr;
            gap: 38px;
          }

          .mr-step-number {
            margin-bottom: 18px;
          }

          .mr-flow-summary {
            flex-wrap: wrap;
            line-height: 2;
          }

          .mr-flow-summary span {
            margin: 0 8px;
          }
        }
      `}</style>

      <section className="mr-how" id="how-it-works">

        <div className="mr-how-container">

          <div className="mr-how-header">

            <div>
              <span className="mr-how-label">
                How MediReach Works
              </span>

              <h2 className="mr-how-title">
                From an unused medicine
                <br />
                to meaningful impact.
              </h2>
            </div>

            <p className="mr-how-intro">
              MediReach creates a structured connection between people
              who have safe unused medicines and organizations that can
              help coordinate their redistribution. Each stage is designed
              to make the process clearer, more organized and transparent.
            </p>

          </div>

          <div className="mr-process-line">

            {steps.map((step) => (
              <article
                className="mr-step"
                key={step.number}
              >

                <div className="mr-step-number">
                  {step.number}
                </div>

                <h3 className="mr-step-title">
                  {step.title}
                </h3>

                <p className="mr-step-description">
                  {step.description}
                </p>

                <span className="mr-step-detail">
                  {step.detail}
                </span>

              </article>
            ))}

          </div>

          <div className="mr-flow-summary">
            DONATE
            <span>→</span>
            VERIFY
            <span>→</span>
            CONNECT
            <span>→</span>
            DISTRIBUTE
          </div>

          <p className="mr-how-note">
            MediReach supports coordination and transparency throughout
            the donation journey. Medicine suitability and distribution
            remain subject to applicable safety requirements and the
            responsible partner organizations.
          </p>

        </div>

      </section>
    </>
  );
}

export default HowMediReachWorks;