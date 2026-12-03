import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";

function DonorSuccess() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      eyebrow="YOU'RE IN"
      title="No waiting, no approval — just list your first donation."
      description="Donor accounts are active immediately. Only NGOs and clinics go through admin verification."
      image="/medireach-donor.jpg"
    >
      <div className="success-card">

        <div className="success-icon">✓</div>

        <p className="eyebrow">ACCOUNT CREATED</p>

        <h1>Welcome to MediReach</h1>

        <p className="subtitle">
          Your donor account is ready. Here's what to do next:
        </p>

        <div className="success-item">
          <div>♢</div>
          <span>
            <strong>List your first donation</strong>
            <small>
              Add the medicine name, expiry, and a photo —
              our AI checks it in seconds.
            </small>
          </span>
        </div>

        <div className="success-item">
          <div>⌁</div>
          <span>
            <strong>Track it in real time</strong>
            <small>
              Watch it move from Pending Verification to
              Accepted to Distributed.
            </small>
          </span>
        </div>

        <div className="success-item">
          <div>♡</div>
          <span>
            <strong>See your impact</strong>
            <small>
              Every completed donation adds to your personal
              impact count.
            </small>
          </span>
        </div>

        <button onClick={() => navigate("/")}>
          Go to My Dashboard
        </button>

      </div>

      <style>{`
        .success-card {
          width: 100%;
          max-width: 500px;
          background: #fffdfc;
          border-radius: 26px;
          padding: 45px 42px;
          box-shadow: 0 20px 60px rgba(73, 35, 48, 0.10);
        }

        .success-icon {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          background: #f7e9e5;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 35px;
          margin-bottom: 22px;
        }

        .eyebrow {
          color: #9d2047;
          font-weight: 700;
          letter-spacing: 1px;
          font-size: 13px;
        }

        .success-card h1 {
          font-size: 30px;
          margin: 7px 0;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.5;
        }

        .success-item {
          display: flex;
          gap: 15px;
          margin: 22px 0;
        }

        .success-item > div {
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

        .success-item strong,
        .success-item small {
          display: block;
        }

        .success-item strong {
          margin-bottom: 5px;
        }

        .success-item small {
          color: #806b74;
          line-height: 1.5;
        }

        .success-card button {
          width: 100%;
          border: none;
          background: #a51f48;
          color: white;
          padding: 15px;
          border-radius: 30px;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          margin-top: 12px;
        }
      `}</style>
    </AuthLayout>
  );
}

export default DonorSuccess;