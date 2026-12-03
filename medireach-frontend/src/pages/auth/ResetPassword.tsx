import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { API_BASE_URL } from "../../config/api";

function ResetPassword() {

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const emailFromUrl =
    searchParams.get("email") || "";

  const [email, setEmail] =
    useState(emailFromUrl);

  const [otp, setOtp] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!otp.trim()) {
      setError("OTP is required");
      return;
    }

    if (otp.trim().length !== 6) {
      setError("OTP must be 6 digits");
      return;
    }

    if (newPassword.length < 6) {
      setError(
        "Password must be at least 6 characters"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        "Passwords do not match"
      );
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email.trim(),
            otp: otp.trim(),
            newPassword,
          }),
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(
          result || "Password reset failed"
        );
      }

      setSuccess(
        "Password reset successfully. Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);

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
      eyebrow="SECURE YOUR ACCOUNT"
      title="Create a new MediReach password."
      description="Enter the OTP sent to your email and choose a new password."
      image="/Login_image.jpeg"
      stats={[
        "OTP protected",
        "Secure password reset",
      ]}
    >

      <div className="reset-card">

        <p className="eyebrow">
          RESET PASSWORD
        </p>

        <h1>Create new password</h1>

        <p className="subtitle">
          Enter the OTP you received and your
          new password.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email address</label>

          <input
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="you@example.com"
          />

          <label>OTP</label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(
                event.target.value.replace(
                  /\D/g,
                  ""
                )
              )
            }
            placeholder="Enter 6-digit OTP"
          />

          <label>New password</label>

          <input
            type="password"
            value={newPassword}
            onChange={(event) =>
              setNewPassword(event.target.value)
            }
            placeholder="Minimum 6 characters"
          />

          <label>Confirm password</label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(
                event.target.value
              )
            }
            placeholder="Confirm your password"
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
              ? "Resetting..."
              : "Reset Password"}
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

        .reset-card {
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

        .reset-card h1 {
          font-size: 32px;
          margin: 0 0 10px;
          color: #321c27;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .reset-card form {
          display: flex;
          flex-direction: column;
        }

        .reset-card label {
          font-size: 14px;
          font-weight: 700;
          color: #7c203d;
          margin-bottom: 8px;
        }

        .reset-card input {
          width: 100%;
          padding: 15px;
          border: 1px solid #e8d5da;
          border-radius: 12px;
          margin-bottom: 15px;
          font-size: 15px;
          outline: none;
          background: #fff;
        }

        .reset-card input:focus {
          border-color: #a51f48;
        }

        .reset-card button {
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

        .reset-card button:disabled {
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

          .reset-card {
            padding: 28px 22px;
          }

        }

      `}</style>

    </AuthLayout>
  );
}

export default ResetPassword;