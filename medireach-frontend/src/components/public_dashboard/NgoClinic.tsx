import React from "react";
import {
  Building2,
  ClipboardList,
  ShieldCheck,
  Search,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const NgoClinic: React.FC = () => {
  const navigate = useNavigate();

  return (
  <div className="ngo-page" id="ngo-clinic">
      {/* HERO */}
      <section className="ngo-hero">
        <div className="hero-content">
          <p className="eyebrow">FOR NGOS AND CLINICS</p>

          <h1>
            Help us connect
            <br />
            medicines with people
            <br />
            who need them.
          </h1>

          <p className="hero-description">
            MediReach helps verified NGOs and clinics discover available
            medicine donations and turn them into meaningful support for
            communities.
          </p>

          <div className="hero-actions">
            <button
              className="primary-button"
              onClick={() => navigate("/register/ngo")}
            >
              Register as an NGO / Clinic
              <ArrowRight size={15} />
            </button>

            <button
              className="secondary-button"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          </div>
        </div>

        <div className="hero-side-card">
          <Building2 size={24} />

          <h3>For verified organizations</h3>

          <p>
            Find suitable medicine donations, manage requirements and keep
            track of the support your organization receives.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">HOW IT WORKS</p>

          <h2>A simple route from need to support.</h2>

          <p>
            MediReach creates a structured connection between organizations
            that need medicines and verified donations available on the
            platform.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="icon-box">
              <ClipboardList size={20} />
            </div>

            <span>01</span>

            <h3>Share your requirements</h3>

            <p>
              Let MediReach know which medicines your organization needs,
              including quantity, category and priority.
            </p>
          </div>

          <div className="step-card">
            <div className="icon-box">
              <Search size={20} />
            </div>

            <span>02</span>

            <h3>Discover donations</h3>

            <p>
              Browse verified medicine donations that are available for
              eligible NGOs and clinics.
            </p>
          </div>

          <div className="step-card">
            <div className="icon-box">
              <ShieldCheck size={20} />
            </div>

            <span>03</span>

            <h3>Receive verified support</h3>

            <p>
              Donations move through the MediReach verification process
              before becoming available to partner organizations.
            </p>
          </div>

          <div className="step-card">
            <div className="icon-box">
              <HeartHandshake size={20} />
            </div>

            <span>04</span>

            <h3>Support your community</h3>

            <p>
              Accepted medicines can then move through collection and
              distribution to the people who need them.
            </p>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="benefits-section">
        <div className="benefits-content">
          <div>
            <p className="eyebrow">WHY PARTNER WITH MEDIREACH?</p>

            <h2>
              Make your organization
              <br />
              respond faster.
            </h2>

            <p className="benefits-description">
              Instead of relying only on disconnected sources of medicine,
              MediReach gives verified organizations a structured way to
              discover available donations.
            </p>
          </div>

          <div className="benefit-list">
            <div className="benefit-item">
              <ShieldCheck size={18} />

              <div>
                <h3>Verified donations</h3>
                <p>
                  Donations go through verification before reaching partner
                  organizations.
                </p>
              </div>
            </div>

            <div className="benefit-item">
              <Search size={18} />

              <div>
                <h3>Better visibility</h3>
                <p>
                  Easily discover medicines that are currently available
                  through the platform.
                </p>
              </div>
            </div>

            <div className="benefit-item">
              <ClipboardList size={18} />

              <div>
                <h3>Requirement management</h3>
                <p>
                  Create and manage medicine requirements according to your
                  organization's needs.
                </p>
              </div>
            </div>

            <div className="benefit-item">
              <HeartHandshake size={18} />

              <div>
                <h3>Meaningful community impact</h3>
                <p>
                  Help move usable medicines from donors to communities where
                  they can make a difference.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <p className="eyebrow">READY TO PARTNER?</p>

        <h2>
          Your organization can help
          <br />
          make every donation count.
        </h2>

        <p>
          Join MediReach and become part of a transparent medicine
          redistribution network.
        </p>

        <button
          className="primary-button"
          onClick={() => navigate("/register/ngo")}
        >
          Register Your Organization
          <ArrowRight size={15} />
        </button>
      </section>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .ngo-page {
          min-height: 100vh;
          background: #fcf4f1;
          color: #3f2931;
          font-family: inherit;
        }

        .ngo-hero {
          max-width: 1280px;
          margin: 0 auto;
          padding: 70px 55px 55px;
          display: grid;
          grid-template-columns: 1.7fr 0.8fr;
          gap: 30px;
          align-items: center;
        }

        .eyebrow {
          margin: 0 0 12px;
          color: #b21f4b;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.14em;
        }

        .hero-content h1 {
          margin: 0;
          font-size: 48px;
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -0.025em;
        }

        .hero-description {
          max-width: 620px;
          margin: 20px 0 0;
          color: #806d75;
          font-size: 14px;
          line-height: 1.8;
        }

        .hero-actions {
          display: flex;
          gap: 10px;
          margin-top: 27px;
        }

        .primary-button,
        .secondary-button {
          border-radius: 8px;
          padding: 12px 17px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
        }

        .primary-button {
          border: 1px solid #b21f4b;
          background: #b21f4b;
          color: white;
        }

        .primary-button:hover {
          background: #991b41;
        }

        .secondary-button {
          border: 1px solid #e5d5d9;
          background: white;
          color: #6f5d65;
        }

        .hero-side-card {
          background: #b21f4b;
          color: white;
          border-radius: 12px;
          padding: 30px;
          min-height: 250px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }

        .hero-side-card svg {
          margin-bottom: auto;
          opacity: 0.9;
        }

        .hero-side-card h3 {
          margin: 0 0 9px;
          font-size: 17px;
        }

        .hero-side-card p {
          margin: 0;
          color: #fbeef1;
          font-size: 10px;
          line-height: 1.7;
        }

        .section {
          max-width: 1280px;
          margin: 0 auto;
          padding: 50px 55px 70px;
        }

        .section-heading {
          max-width: 650px;
          margin-bottom: 30px;
        }

        .section-heading h2,
        .benefits-content h2,
        .cta-section h2 {
          margin: 0;
          color: #3f2931;
          font-size: 30px;
          line-height: 1.2;
          font-weight: 800;
        }

        .section-heading > p:last-child {
          margin: 12px 0 0;
          color: #8f7b83;
          font-size: 11px;
          line-height: 1.7;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }

        .step-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 10px;
          padding: 22px;
          min-height: 245px;
        }

        .icon-box {
          width: 40px;
          height: 40px;
          border-radius: 9px;
          background: #f9e9ee;
          color: #b21f4b;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 25px;
        }

        .step-card > span {
          color: #b21f4b;
          font-size: 8px;
          font-weight: 800;
        }

        .step-card h3 {
          margin: 7px 0 8px;
          font-size: 13px;
          color: #3f2931;
        }

        .step-card p {
          margin: 0;
          color: #8f7b83;
          font-size: 9px;
          line-height: 1.7;
        }

        .benefits-section {
          background: #fff;
          border-top: 1px solid #eadfe2;
          border-bottom: 1px solid #eadfe2;
        }

        .benefits-content {
          max-width: 1280px;
          margin: 0 auto;
          padding: 65px 55px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 70px;
        }

        .benefits-description {
          max-width: 500px;
          color: #8f7b83;
          font-size: 11px;
          line-height: 1.8;
          margin-top: 15px;
        }

        .benefit-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .benefit-item {
          display: flex;
          gap: 14px;
          padding: 15px;
          background: #fff8f9;
          border: 1px solid #eadfe2;
          border-radius: 9px;
        }

        .benefit-item > svg {
          flex-shrink: 0;
          color: #b21f4b;
          margin-top: 2px;
        }

        .benefit-item h3 {
          margin: 0 0 5px;
          color: #3f2931;
          font-size: 11px;
        }

        .benefit-item p {
          margin: 0;
          color: #8f7b83;
          font-size: 8px;
          line-height: 1.6;
        }

        .cta-section {
          max-width: 850px;
          margin: 0 auto;
          padding: 75px 25px;
          text-align: center;
        }

        .cta-section h2 {
          font-size: 34px;
        }

        .cta-section > p:not(.eyebrow) {
          color: #8f7b83;
          font-size: 11px;
          line-height: 1.7;
          margin: 13px auto 22px;
          max-width: 570px;
        }

        @media (max-width: 900px) {
          .ngo-hero {
            grid-template-columns: 1fr;
          }

          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .benefits-content {
            grid-template-columns: 1fr;
            gap: 35px;
          }
        }

        @media (max-width: 600px) {
          .ngo-hero,
          .section,
          .benefits-content {
            padding-left: 20px;
            padding-right: 20px;
          }

          .hero-content h1 {
            font-size: 36px;
          }

          .hero-actions {
            flex-direction: column;
          }

          .steps-grid {
            grid-template-columns: 1fr;
          }

          .section-heading h2,
          .benefits-content h2 {
            font-size: 25px;
          }

          .cta-section h2 {
            font-size: 27px;
          }
        }
      `}</style>
    </div>
  );
};

export default NgoClinic;