import { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { API_BASE_URL } from "../../config/api";

interface LoginForm {
  email: string;
  password: string;
}

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

const onSubmit = async (data: LoginForm) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    // A sleeping free server answers with an HTML page, not JSON
    let result: any;
    try {
      result = await response.json();
    } catch {
      throw new Error(
        "The server is waking up. Please wait about a minute and try again."
      );
    }

    if (!response.ok) {
      throw new Error(result.message || "Login failed");
    }

    // Store JWT token
    localStorage.setItem("token", result.token);

    // Store logged-in user information
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role,
      })
    );

    // Redirect according to role
    switch (result.role) {
      case "DONOR":
        navigate("/donor/dashboard");
        break;

      case "NGO_CLINIC":
        navigate("/ngo/dashboard");
        break;

      case "VERIFIER":
        navigate("/verifier/dashboard");
        break;

      case "ADMIN":
        navigate("/admin/dashboard");
        break;

      default:
        throw new Error("Unknown user role");
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong during login";

    alert(message);
  }
};

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Every login keeps a donation moving toward someone who needs it."
      description="Log in to track donations, manage requests, or continue verifying medicines."
      image="/Donate%20Medicines,%20Heal%20Lives.png"
      stats={[
        "3,240+ patients helped",
        "86 verified partners",
      ]}
    >
      <div className="login-card">

        <p className="eyebrow">LOG IN</p>

        <h1>Welcome back</h1>

        <p className="subtitle">
          Log in to track donations, manage requests, or continue
          verifying medicines.
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>

          <label>Email address</label>

          <input
            type="email"
            placeholder="you@example.com"
            {...register("email", {
              required: "Email is required",
            })}
          />

          {errors.email && (
            <span className="error">
              {errors.email.message}
            </span>
          )}

          <label>Password</label>

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••"
              {...register("password", {
                required: "Password is required",
              })}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {errors.password && (
            <span className="error">
              {errors.password.message}
            </span>
          )}

        <div
          className="forgot"
          onClick={() => navigate("/forgot-password")}
        >
          Forgot password?
        </div>

          <button type="submit">
            Log In
          </button>
        </form>

        <div className="divider">
          <span>New to MediReach?</span>
        </div>

        <div className="register-buttons">

          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/register/donor")}
          >
            Register as Donor
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/register/ngo")}
          >
            Register as NGO / Clinic
          </button>

        </div>

        <p className="admin-note">
          Verifiers and administrators use credentials created
          through MediReach administration.
        </p>

      </div>

      <style>{`
        .login-card {
          width: 100%;
          max-width: 440px;
          background: #fffdfc;
          border-radius: 26px;
          padding: 42px;
          box-shadow: 0 20px 60px rgba(73, 35, 48, 0.10);
        }

        .eyebrow {
          color: #9d2047;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }

        .login-card h1 {
          font-size: 32px;
          margin: 0 0 10px;
          color: #321c27;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .login-card form {
          display: flex;
          flex-direction: column;
        }

        .login-card label {
          font-size: 14px;
          font-weight: 700;
          color: #7c203d;
          margin-bottom: 8px;
        }

        .login-card input {
          width: 100%;
          padding: 15px;
          border: 1px solid #e8d5da;
          border-radius: 12px;
          margin-bottom: 8px;
          font-size: 15px;
          outline: none;
          background: #fff;
        }

        .login-card input:focus {
          border-color: #a51f48;
        }

        .password-field {
          position: relative;
          margin-bottom: 8px;
        }

        .login-card .password-field input {
          margin-bottom: 0;
          padding-right: 50px;
        }

        .login-card form .password-toggle {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          display: flex;
          padding: 4px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #7c203d;
          cursor: pointer;
        }

        .error {
          color: #c62828;
          font-size: 12px;
          margin-bottom: 12px;
        }

        .forgot {
          text-align: right;
          color: #9d2047;
          font-size: 14px;
          font-weight: 600;
          margin: 8px 0 18px;
          cursor: pointer;
        }

        .login-card form button {
          border: none;
          background: #a51f48;
          color: white;
          padding: 15px;
          border-radius: 30px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 28px 0 18px;
          color: #8a737c;
          font-size: 13px;
        }

        .divider::before,
        .divider::after {
          content: "";
          height: 1px;
          background: #eadde1;
          flex: 1;
        }

        .register-buttons {
          display: flex;
          gap: 10px;
        }

        .secondary-button {
          flex: 1;
          padding: 13px 10px;
          border: 1px solid #ead5db;
          background: white;
          color: #9d2047;
          border-radius: 25px;
          font-weight: 700;
          cursor: pointer;
        }

        .secondary-button:hover {
          background: #fbf0f3;
        }

        .admin-note {
          text-align: center;
          color: #b09ca3;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 24px;
        }

        @media (max-width: 500px) {
          .login-card {
            padding: 28px 22px;
          }

          .register-buttons {
            flex-direction: column;
          }
        }
      `}</style>
    </AuthLayout>
  );
}

export default Login;