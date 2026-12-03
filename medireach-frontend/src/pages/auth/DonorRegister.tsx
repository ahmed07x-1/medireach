import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";

interface DonorRegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

function DonorRegister() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<DonorRegisterForm>();

  const password = watch("password");

  const onSubmit = async (data: DonorRegisterForm) => {
    try {
      const response = await fetch("http://localhost:8081/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          role: "DONOR",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Registration failed");
      }

      alert("Donor registration successful!");

      navigate("/login");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong during registration";

      alert(message);
    }
  };

  return (
    <AuthLayout
      eyebrow="JOIN MEDIREACH"
      title="Turn unused medicines into meaningful help."
      description="Register as a donor and help verified NGOs and clinics redistribute safe, usable medicines."
      image="/Together%20for%20a%20Healthier%20Tomorrow.png"
      stats={[
        "3,240+ patients helped",
       "86 verified partners",
      ]}
    >
      <div className="register-card">

        <p className="eyebrow">DONOR REGISTRATION</p>

        <h1>Create your account</h1>

        <p className="subtitle">
          Register as a medicine donor to start contributing
          safe and usable medicines.
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Name */}
          <label>Full name</label>

          <input
            type="text"
            placeholder="Enter your full name"
            {...register("name", {
              required: "Name is required",
            })}
          />

          {errors.name && (
            <span className="error">
              {errors.name.message}
            </span>
          )}

          {/* Email */}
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

          {/* Password */}
          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
          />

          {errors.password && (
            <span className="error">
              {errors.password.message}
            </span>
          )}

          {/* Confirm Password */}
          <label>Confirm password</label>

          <input
            type="password"
            placeholder="Re-enter your password"
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) =>
                value === password || "Passwords do not match",
            })}
          />

          {errors.confirmPassword && (
            <span className="error">
              {errors.confirmPassword.message}
            </span>
          )}

          <button type="submit">
            Create Donor Account
          </button>

        </form>

        <div className="login-link">
          Already have an account?
          <button
            type="button"
            onClick={() => navigate("/login")}
          >
            Log in
          </button>
        </div>

        <p className="admin-note">
          Your account will be registered with the DONOR role.
        </p>

      </div>

      <style>{`
        .register-card {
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

        .register-card h1 {
          font-size: 32px;
          margin: 0 0 10px;
          color: #321c27;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .register-card form {
          display: flex;
          flex-direction: column;
        }

        .register-card label {
          font-size: 14px;
          font-weight: 700;
          color: #7c203d;
          margin-bottom: 8px;
        }

        .register-card input {
          width: 100%;
          padding: 15px;
          border: 1px solid #e8d5da;
          border-radius: 12px;
          margin-bottom: 8px;
          font-size: 15px;
          outline: none;
          background: #fff;
          box-sizing: border-box;
        }

        .register-card input:focus {
          border-color: #a51f48;
        }

        .error {
          color: #c62828;
          font-size: 12px;
          margin-bottom: 12px;
        }

        .register-card form button {
          border: none;
          background: #a51f48;
          color: white;
          padding: 15px;
          border-radius: 30px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 10px;
        }

        .register-card form button:hover {
          background: #8f2444;
        }

        .login-link {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 5px;
          margin-top: 24px;
          color: #765f69;
          font-size: 14px;
        }

        .login-link button {
          border: none;
          background: transparent;
          color: #9d2047;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }

        .admin-note {
          text-align: center;
          color: #b09ca3;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 20px;
        }

        @media (max-width: 500px) {
          .register-card {
            padding: 28px 22px;
          }
        }
      `}</style>
    </AuthLayout>
  );
}

export default DonorRegister;