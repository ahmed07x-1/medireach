import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";

function NgoSubmitted() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      eyebrow="ALMOST THERE"
      title="Verification keeps every donor and patient safe."
      description="Every organization on MediReach is checked by a real admin — not just approved on signup."
      image="/medireach-ngo.jpg"
    >
      <div className="submitted-card">

        <div className="submitted-icon">◷</div>

        <p className="eyebrow">
          REGISTRATION SUBMITTED
        </p>

        <h1>You're in the queue</h1>

        <p className="subtitle">
          Thanks for registering your organization with
          MediReach. Here's what happens next:
        </p>

        <div className="submitted-item">
          <div>♧</div>
          <span>
            <strong>We've notified our admin team</strong>
            <small>
              They're reviewing your registration and
              verification document now.
            </small>
          </span>
        </div>

        <div className="submitted-item">
          <div>✉</div>
          <span>
            <strong>You'll get an email</strong>
            <small>
              The moment your account is approved — usually
              within 24–48 hours.
            </small>
          </span>
        </div>

        <div className="submitted-item">
          <div>⌁</div>
          <span>
            <strong>Log in to get started</strong>
            <small>
              Once verified, donations matching your needs
              are waiting immediately.
            </small>
          </span>
        </div>

        <button
          className="home-button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>

        <p className="already">
          Already verified?{" "}
          <span onClick={() => navigate("/login")}>
            Log in
          </span>
        </p>

      </div>

      <style>{`
        .submitted-card {
          width: 100%;
          max-width: 500px;
          background: #fffdfc;
          border-radius: 26px;
          padding: 45px 42px;
          box-shadow: 0 20px 60px rgba(73, 35, 48, 0.10);
        }

        .submitted-icon {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          background: #f8e9e6;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          margin-bottom: 20px;
        }

        .eyebrow {
          color: #9d2047;
          font-weight: 700;
          letter-spacing: 1px;
          font-size: 13px;
        }

        .submitted-card h1 {
          font-size: 31px;
          margin: 7px 0;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.5;
        }

        .submitted-item {
          display: flex;
          gap: 15px;
          margin: 23px 0;
        }

        .submitted-item > div {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #f8e9e6;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .submitted-item strong,
        .submitted-item small {
          display: block;
        }

        .submitted-item strong {
          margin-bottom: 4px;
        }

        .submitted-item small {
          color: #806b74;
          line-height: 1.5;
        }

        .home-button {
          width: 100%;
          background: white;
          border: 1px solid #a51f48;
          color: #9d2047;
          padding: 14px;
          border-radius: 30px;
          font-weight: 700;
          cursor: pointer;
        }

        .already {
          text-align: center;
          color: #8c757d;
          font-size: 13px;
        }

        .already span {
          color: #9d2047;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>
    </AuthLayout>
  );
}

export default NgoSubmitted;