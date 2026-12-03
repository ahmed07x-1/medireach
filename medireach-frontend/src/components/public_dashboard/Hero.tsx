function Hero() {
  return (
    <>
      <style>{`
        .mr-hero {
          background: #fcf9f9;

          overflow: hidden;
        }

        .mr-hero-container {
          max-width: 1280px;

          min-height: 640px;

          margin: 0 auto;

          padding: 78px 40px;

          display: grid;

          grid-template-columns: 1fr 1fr;

          align-items: center;

          gap: 70px;
        }

        .mr-hero-content {
          max-width: 590px;
        }

        /* ================= LABEL ================= */

        .mr-hero-label {
          display: inline-block;

          margin-bottom: 21px;

          color: #a92d52;

          font-size: 10px;

          font-weight: 700;

          letter-spacing: 1.5px;
        }

        /* ================= HEADING ================= */

        .mr-hero h1 {
          margin: 0;

          color: #3f2931;

          font-size: clamp(48px, 5vw, 70px);

          line-height: 0.99;

          letter-spacing: -3px;

          font-weight: 700;
        }

        .mr-hero h1 span {
          color: #a92d52;
        }

        /* ================= DESCRIPTION ================= */

        .mr-hero-description {
          max-width: 510px;

          margin: 27px 0 29px;

          color: #6f6468;

          font-size: 15px;

          line-height: 1.7;
        }

        /* ================= BUTTONS ================= */

        .mr-hero-buttons {
          display: flex;

          align-items: center;

          gap: 12px;
        }

        .mr-primary-button,
        .mr-secondary-button {
          padding: 13px 20px;

          border-radius: 7px;

          text-decoration: none;

          font-size: 12px;

          font-weight: 600;

          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease,
            transform 0.2s ease;
        }

        .mr-primary-button {
          background: #a92d52;

          color: #ffffff;
        }

        .mr-primary-button:hover {
          background: #8f2444;

          transform: translateY(-1px);
        }

        .mr-secondary-button {
          background: #ffffff;

          color: #4e4247;

          border: 1px solid #cfc2c6;
        }

        .mr-secondary-button:hover {
          border-color: #a92d52;

          color: #a92d52;
        }

        /* ================= TRUST ================= */

        .mr-hero-trust {
          display: flex;

          flex-wrap: wrap;

          gap: 20px;

          margin-top: 27px;
        }

        .mr-hero-trust span {
          color: #827579;

          font-size: 10px;

          font-weight: 500;
        }

        /* ================= IMAGE ================= */

        .mr-hero-visual {
          position: relative;
        }

        .mr-hero-image-wrapper {
          height: 465px;

          overflow: hidden;

          border-radius: 10px;

          box-shadow:
            0 25px 60px rgba(63, 41, 49, 0.12);
        }

        .mr-hero-image-wrapper img {
          width: 100%;

          height: 100%;

          display: block;

          object-fit: cover;
        }

        /* ================= VERIFIED CARD ================= */

        .mr-verified-card {
          position: absolute;

          left: -28px;

          bottom: 25px;

          display: flex;

          align-items: center;

          gap: 11px;

          padding: 13px 16px;

          background: #ffffff;

          border: 1px solid #eadfe2;

          border-radius: 9px;

          box-shadow:
            0 12px 35px rgba(63, 41, 49, 0.12);
        }

        .mr-verified-icon {
          width: 30px;

          height: 30px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 50%;

          background: #f6e9ed;

          color: #a92d52;

          font-size: 13px;

          font-weight: 700;
        }

        .mr-verified-text strong {
          display: block;

          color: #3f2931;

          font-size: 11px;
        }

        .mr-verified-text small {
          display: block;

          margin-top: 3px;

          color: #837579;

          font-size: 9px;
        }

        /* ================= TABLET ================= */

        @media (max-width: 900px) {
          .mr-hero-container {
            grid-template-columns: 1fr;

            gap: 50px;

            padding-top: 60px;

            padding-bottom: 65px;
          }

          .mr-hero-content {
            max-width: 700px;
          }

          .mr-hero-image-wrapper {
            height: 420px;
          }

          .mr-verified-card {
            left: 20px;
          }
        }

        /* ================= MOBILE ================= */

        @media (max-width: 600px) {
          .mr-hero-container {
            padding: 50px 20px;
          }

          .mr-hero h1 {
            font-size: 46px;

            letter-spacing: -2px;
          }

          .mr-hero-description {
            font-size: 14px;
          }

          .mr-hero-buttons {
            flex-direction: column;

            align-items: stretch;
          }

          .mr-primary-button,
          .mr-secondary-button {
            text-align: center;
          }

          .mr-hero-image-wrapper {
            height: 300px;
          }

          .mr-verified-card {
            left: 12px;

            bottom: 14px;
          }
        }
      `}</style>

      <section
        className="mr-hero"
        id="home"
      >
        <div className="mr-hero-container">

          <div className="mr-hero-content">

            <span className="mr-hero-label">
              MEDICINE DONATION & REDISTRIBUTION
            </span>

            <h1>
              Give Unused
              <br />
              Medicines a
              <br />
              <span>Purpose.</span>
            </h1>

            <p className="mr-hero-description">
              MediReach connects safe, unused medicines
              with NGOs and clinics working to support
              communities in need.
            </p>

            <div className="mr-hero-buttons">

              <a
                href="/login"
                className="mr-primary-button"
              >
                Donate Medicine
              </a>

              <a
                href="#how-it-works"
                className="mr-secondary-button"
              >
                See How It Works
              </a>

            </div>

            <div className="mr-hero-trust">

              <span>
                ✓ Safe
              </span>

              <span>
                ✓ Transparent
              </span>

              <span>
                ✓ Community Driven
              </span>

            </div>

          </div>

          <div className="mr-hero-visual">

            <div className="mr-hero-image-wrapper">

              <img
                src="/hero section.png"
                alt="MediReach medicine donation"
              />

            </div>

            <div className="mr-verified-card">

              <span className="mr-verified-icon">
                ✓
              </span>

              <div className="mr-verified-text">

                <strong>
                  Donation Verified
                </strong>

                <small>
                  Ready for redistribution
                </small>

              </div>

            </div>

          </div>

        </div>
      </section>
    </>
  );
}

export default Hero;