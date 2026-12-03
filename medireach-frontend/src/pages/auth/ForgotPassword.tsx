import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { API_BASE_URL } from "../../config/api";

function ForgotPassword() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(
          result || "Unable to send OTP"
        );
      }

      setSuccess(
        "OTP has been sent to your email address."
      );

      setTimeout(() => {
        navigate(
          `/reset-password?email=${encodeURIComponent(
            email.trim()
          )}`
        );
      }, 1200);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );

    } finally {

      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="PASSWORD RECOVERY"
      title="Let's get you back into MediReach."
      description="Enter your registered email address and we'll send you a verification code."
      image="/Login_image.jpeg"
      stats={[
        "Secure account recovery",
        "OTP verification",
      ]}
    >

      <div className="forgot-card">

        <p className="eyebrow">
          FORGOT PASSWORD
        </p>

        <h1>Reset your password</h1>

        <p className="subtitle">
          Enter the email address associated with
          your MediReach account.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email address</label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
          />

          {error && (
            <div className="error">
              {error}
            </div>
          )}

          {success && (
            <div className="success">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Sending OTP..."
              : "Send OTP"}
          </button>

        </form>

        <div
          className="back-login"
          onClick={() => navigate("/login")}
        >
          ← Back to Login
        </div>

      </div>

      <style>{`

        .forgot-card {
          width: 100%;
          max-width: 440px;
          background: #fffdfc;
          border-radius: 26px;
          padding: 42px;
          box-shadow:
            0 20px 60px
            rgba(73, 35, 48, 0.10);
        }

        .eyebrow {
          color: #9d2047;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }

        .forgot-card h1 {
          font-size: 32px;
          margin: 0 0 10px;
          color: #321c27;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .forgot-card form {
          display: flex;
          flex-direction: column;
        }

        .forgot-card label {
          font-size: 14px;
          font-weight: 700;
          color: #7c203d;
          margin-bottom: 8px;
        }

        .forgot-card input {
          width: 100%;
          padding: 15px;
          border: 1px solid #e8d5da;
          border-radius: 12px;
          margin-bottom: 14px;
          font-size: 15px;
          outline: none;
          background: #fff;
        }

        .forgot-card input:focus {
          border-color: #a51f48;
        }

        .forgot-card button {
          border: none;
          background: #a51f48;
          color: white;
          padding: 15px;
          border-radius: 30px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
        }

        .forgot-card button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error {
          color: #c62828;
          background: #fff1f1;
          border-radius: 10px;
          padding: 10px;
          font-size: 13px;
          margin-bottom: 10px;
        }

        .success {
          color: #287a46;
          background: #eef9f1;
          border-radius: 10px;
          padding: 10px;
          font-size: 13px;
          margin-bottom: 10px;
        }

        .back-login {
          text-align: center;
          margin-top: 24px;
          color: #9d2047;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 500px) {

          .forgot-card {
            padding: 28px 22px;
          }

        }

      `}</style>

    </AuthLayout>
  );
}

export default ForgotPassword;