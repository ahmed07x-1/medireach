import { useState } from "react";

function MedicineDemand_Needs() {
  const [activeCategory, setActiveCategory] = useState("All");

  const demands = [
    {
      medicine: "Pain Relief",
      category: "General",
      demand: "High",
      requests: 128,
      organizations: 18,
    },
    {
      medicine: "Cold & Flu",
      category: "General",
      demand: "Medium",
      requests: 74,
      organizations: 11,
    },
    {
      medicine: "Diabetes Care",
      category: "Chronic Care",
      demand: "High",
      requests: 96,
      organizations: 15,
    },
    {
      medicine: "Blood Pressure Care",
      category: "Chronic Care",
      demand: "High",
      requests: 112,
      organizations: 17,
    },
    {
      medicine: "Antibiotics",
      category: "Prescription",
      demand: "High",
      requests: 84,
      organizations: 13,
    },
    {
      medicine: "First Aid",
      category: "General",
      demand: "Medium",
      requests: 51,
      organizations: 9,
    },
  ];

  const categories = [
    "All",
    "General",
    "Chronic Care",
    "Prescription",
  ];

  const filteredDemands =
    activeCategory === "All"
      ? demands
      : demands.filter(
          (item) => item.category === activeCategory
        );

  return (
    <>
      <style>{`
        .mr-needs {
          background: #fbf3f0;
          border-bottom: 1px solid #eadbd8;
        }

        .mr-needs-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 92px 35px;
        }

        .mr-needs-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;

          gap: 40px;
          margin-bottom: 45px;
        }

        .mr-needs-label {
          display: inline-block;

          margin-bottom: 13px;

          color: #a51f49;

          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.6px;
          text-transform: uppercase;
        }

        .mr-needs-title {
          margin: 0;

          color: #351f27;

          font-size: clamp(35px, 4vw, 48px);
          line-height: 1.05;
          letter-spacing: -2px;
        }

        .mr-needs-description {
          max-width: 530px;

          margin: 17px 0 0;

          color: #766b6e;

          font-size: 14px;
          line-height: 1.7;
        }

        .mr-needs-summary {
          min-width: 180px;

          padding: 17px 19px;

          border: 1px solid #e2c9cf;
          border-radius: 8px;

          background: #fffaf8;
        }

        .mr-needs-summary strong {
          display: block;

          color: #a51f49;

          font-size: 24px;
          line-height: 1;
        }

        .mr-needs-summary span {
          display: block;

          margin-top: 7px;

          color: #766a6e;

          font-size: 10px;
        }

        .mr-needs-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 20px;

          margin-bottom: 20px;

          padding-bottom: 17px;

          border-bottom: 1px solid #dfcecb;
        }

        .mr-category-filter {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .mr-category-button {
          padding: 8px 13px;

          border: 1px solid #dfc8ce;
          border-radius: 5px;

          background: transparent;
          color: #6f6266;

          font-family: inherit;
          font-size: 10px;
          font-weight: 600;

          cursor: pointer;

          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease;
        }

        .mr-category-button:hover {
          border-color: #a51f49;
          color: #a51f49;
        }

        .mr-category-button.active {
          background: #a51f49;
          border-color: #a51f49;
          color: #ffffff;
        }

        .mr-needs-note {
          color: #8b7b80;
          font-size: 10px;
        }

        .mr-demand-table {
          overflow: hidden;

          border: 1px solid #e4d0d3;
          border-radius: 9px;

          background: #fffaf8;
        }

        .mr-demand-head,
        .mr-demand-row {
          display: grid;
          grid-template-columns: 1.4fr 1fr 0.8fr 0.8fr 0.8fr;

          align-items: center;
        }

        .mr-demand-head {
          min-height: 48px;

          background: #f5e8e5;

          border-bottom: 1px solid #e2ced0;

          color: #725d63;

          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }

        .mr-demand-row {
          min-height: 82px;

          border-bottom: 1px solid #eee0dd;

          color: #55474c;

          font-size: 11px;

          transition: background 0.2s ease;
        }

        .mr-demand-row:last-child {
          border-bottom: none;
        }

        .mr-demand-row:hover {
          background: #fdf5f3;
        }

        .mr-demand-cell {
          padding: 15px 17px;
        }

        .mr-demand-head .mr-demand-cell:first-child,
        .mr-demand-row .mr-demand-cell:first-child {
          padding-left: 22px;
        }

        .mr-medicine-name {
          display: block;

          color: #3d2930;

          font-size: 12px;
          font-weight: 700;
        }

        .mr-medicine-category {
          display: block;

          margin-top: 5px;

          color: #948287;

          font-size: 9px;
        }

        .mr-demand-level {
          display: inline-flex;
          align-items: center;
          gap: 6px;

          padding: 6px 9px;

          border-radius: 4px;

          font-size: 9px;
          font-weight: 700;
        }

        .mr-demand-level.high {
          background: #f5dce3;
          color: #9f1f47;
        }

        .mr-demand-level.medium {
          background: #f5e9d9;
          color: #94672c;
        }

        .mr-demand-indicator {
          width: 5px;
          height: 5px;

          border-radius: 50%;

          background: currentColor;
        }

        .mr-demand-number {
          color: #49383e;
          font-weight: 600;
        }

        .mr-demand-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 25px;

          margin-top: 25px;
          padding: 19px 20px;

          border-radius: 8px;

          background: #a51f49;
          color: #ffffff;
        }

        .mr-demand-footer-text {
          max-width: 680px;

          font-size: 11px;
          line-height: 1.6;
        }

        .mr-demand-footer-text strong {
          display: block;

          margin-bottom: 4px;

          font-size: 12px;
        }

        .mr-demand-action {
          padding: 10px 15px;

          border: 1px solid rgba(255,255,255,0.5);
          border-radius: 5px;

          background: transparent;
          color: #ffffff;

          text-decoration: none;

          font-size: 10px;
          font-weight: 700;

          white-space: nowrap;

          transition: background 0.2s ease;
        }

        .mr-demand-action:hover {
          background: rgba(255,255,255,0.12);
        }

        @media (max-width: 850px) {
          .mr-needs-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .mr-demand-head,
          .mr-demand-row {
            grid-template-columns: 1.4fr 0.8fr 0.7fr;
          }

          .mr-demand-head .mr-demand-cell:nth-child(4),
          .mr-demand-head .mr-demand-cell:nth-child(5),
          .mr-demand-row .mr-demand-cell:nth-child(4),
          .mr-demand-row .mr-demand-cell:nth-child(5) {
            display: none;
          }
        }

        @media (max-width: 600px) {
          .mr-needs-container {
            padding: 65px 20px;
          }

          .mr-needs-title {
            font-size: 34px;
          }

          .mr-needs-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .mr-needs-note {
            display: none;
          }

          .mr-demand-head,
          .mr-demand-row {
            grid-template-columns: 1.3fr 0.8fr;
          }

          .mr-demand-head .mr-demand-cell:nth-child(3),
          .mr-demand-row .mr-demand-cell:nth-child(3) {
            display: none;
          }

          .mr-demand-footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .mr-demand-action {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>

      <section
        className="mr-needs"
        id="medicine-needs"
      >

        <div className="mr-needs-container">

          <div className="mr-needs-header">

            <div>

              <span className="mr-needs-label">
                Medicine Demand / Needs
              </span>

              <h2 className="mr-needs-title">
                Where medicines
                <br />
                are needed most.
              </h2>

              <p className="mr-needs-description">
                Organizations on MediReach can communicate medicine
                requirements, helping donors understand where available
                medicines may be most useful.
              </p>

            </div>

            <div className="mr-needs-summary">
              <strong>24</strong>
              <span>
                active medicine requirements
              </span>
            </div>

          </div>

          <div className="mr-needs-toolbar">

            <div className="mr-category-filter">

              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    activeCategory === category
                      ? "mr-category-button active"
                      : "mr-category-button"
                  }
                  onClick={() =>
                    setActiveCategory(category)
                  }
                >
                  {category}
                </button>
              ))}

            </div>

            <span className="mr-needs-note">
              Demand levels are platform indicators
            </span>

          </div>

          <div className="mr-demand-table">

            <div className="mr-demand-head">

              <div className="mr-demand-cell">
                Medicine Category
              </div>

              <div className="mr-demand-cell">
                Current Need
              </div>

              <div className="mr-demand-cell">
                Requests
              </div>

              <div className="mr-demand-cell">
                Organizations
              </div>

              <div className="mr-demand-cell">
                Status
              </div>

            </div>

            {filteredDemands.map((item) => (
              <div
                className="mr-demand-row"
                key={item.medicine}
              >

                <div className="mr-demand-cell">

                  <span className="mr-medicine-name">
                    {item.medicine}
                  </span>

                  <span className="mr-medicine-category">
                    {item.category}
                  </span>

                </div>

                <div className="mr-demand-cell">

                  <span
                    className={
                      item.demand === "High"
                        ? "mr-demand-level high"
                        : "mr-demand-level medium"
                    }
                  >
                    <span className="mr-demand-indicator"></span>
                    {item.demand}
                  </span>

                </div>

                <div className="mr-demand-cell">
                  <span className="mr-demand-number">
                    {item.requests}
                  </span>
                </div>

                <div className="mr-demand-cell">
                  <span className="mr-demand-number">
                    {item.organizations}
                  </span>
                </div>

                <div className="mr-demand-cell">
                  <span className="mr-demand-number">
                    Active
                  </span>
                </div>

              </div>
            ))}

          </div>

          <div className="mr-demand-footer">

            <div className="mr-demand-footer-text">

              <strong>
                Have medicine that matches a current need?
              </strong>

              Your donation could help an organization discover
              medicines that are currently being requested.

            </div>

            <a
              href="/donate"
              className="mr-demand-action"
            >
              Donate Medicine →
            </a>

          </div>

        </div>

      </section>
    </>
  );
}

export default MedicineDemand_Needs;