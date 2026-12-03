import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../components/auth/AuthLayout";
import { API_BASE_URL } from "../../config/api";

interface NgoForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;

  organizationName: string;
  registrationNumber: string;
  organizationType: string;
  location: string;
  verificationDocument: FileList;
}

function NgoRegister() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NgoForm>();

  const password = watch("password");
  const formData = watch();

  const nextStep = () => {
    setStep((current) => current + 1);
  };

  const previousStep = () => {
    setStep((current) => current - 1);
  };

  // =====================================================
  // SUBMIT NGO REGISTRATION
  // =====================================================

  const submitRegistration = async (data: NgoForm) => {
    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/register/ngo`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            password: data.password,
            phone: data.phone,
            organizationName: data.organizationName,
            registrationNumber: data.registrationNumber,
            organizationType: data.organizationType,
            location: data.location,
            verificationDocument:
              data.verificationDocument?.[0]?.name || "",
          }),
        }
      );

      // -------------------------------------------------
      // IMPORTANT:
      // Read the response as text first.
      // This prevents:
      // "Unexpected end of JSON input"
      // -------------------------------------------------

      const responseText = await response.text();

      let result: any = null;

      if (responseText.trim()) {
        try {
          result = JSON.parse(responseText);
        } catch {
          result = null;
        }
      }

      // -------------------------------------------------
      // BACKEND ERROR
      // -------------------------------------------------

      if (!response.ok) {
        const backendMessage =
          result?.message ||
          result?.error ||
          responseText ||
          `NGO registration failed (${response.status})`;

        throw new Error(backendMessage);
      }

      // -------------------------------------------------
      // SUCCESS
      // -------------------------------------------------

      console.log(
        "NGO registration successful:",
        result
      );

      alert(
        "NGO/Clinic registration submitted successfully. Your account is pending admin verification."
      );

      navigate("/register/ngo/submitted");

    } catch (error) {
      console.error(
        "NGO registration error:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong during NGO registration";

      alert(message);

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="REGISTER YOUR ORGANIZATION"
      title={
        step === 3
          ? "One last check before it goes to our admin team."
          : "Verified organizations get matched first."
      }
      description={
        step === 3
          ? "Most organizations hear back within 24–48 hours."
          : "Our admin team reviews every NGO and clinic before approving access — it keeps every donation on this platform trustworthy."
      }
      image="/Building%20Healthier%20Communities%20Together.png"
    >
      <div className="ngo-card">

        {/* ROLE SWITCH */}

        <div className="role-switch">

          <button
            type="button"
            onClick={() =>
              navigate("/register/donor")
            }
          >
            Donor
          </button>

          <button
            type="button"
            className="active"
          >
            NGO / Clinic
          </button>

        </div>

        {/* STEPS */}

        <div className="steps">

          <div
            className={`step ${
              step >= 1 ? "active" : ""
            }`}
          >
            <span>
              {step > 1 ? "✓" : "1"}
            </span>

            <small>
              Account
            </small>
          </div>

          <div
            className={`line ${
              step >= 2 ? "active" : ""
            }`}
          ></div>

          <div
            className={`step ${
              step >= 2 ? "active" : ""
            }`}
          >
            <span>
              {step > 2 ? "✓" : "2"}
            </span>

            <small>
              Organization
            </small>
          </div>

          <div
            className={`line ${
              step >= 3 ? "active" : ""
            }`}
          ></div>

          <div
            className={`step ${
              step >= 3 ? "active" : ""
            }`}
          >
            <span>3</span>

            <small>
              Review
            </small>
          </div>

        </div>

        {/* =================================================
            STEP 1
        ================================================= */}

        {step === 1 && (
          <div>

            <h1>
              Create your organization's account
            </h1>

            <p className="subtitle">
              Step 1 of 3 — basic contact details for whoever
              manages this account.
            </p>

            <label>
              Contact Person Name
            </label>

            <input
              placeholder="e.g. Anitha Raman"
              {...register("name", {
                required:
                  "Contact person name is required",
              })}
            />

            {errors.name && (
              <span className="error">
                {errors.name.message}
              </span>
            )}

            <label>
              Work Email
            </label>

            <input
              type="email"
              placeholder="contact@yourngo.org"
              {...register("email", {
                required:
                  "Work email is required",
              })}
            />

            {errors.email && (
              <span className="error">
                {errors.email.message}
              </span>
            )}

            <label>
              Phone Number
            </label>

            <input
              placeholder="+91 98765 43210"
              {...register("phone", {
                required:
                  "Phone number is required",
              })}
            />

            {errors.phone && (
              <span className="error">
                {errors.phone.message}
              </span>
            )}

            <div className="two-columns">

              <div>

                <label>
                  Password
                </label>

                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password", {
                      required:
                        "Password is required",
                      minLength: {
                        value: 6,
                        message:
                          "Minimum 6 characters",
                      },
                    })}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <span className="error">
                    {errors.password.message}
                  </span>
                )}

              </div>

              <div>

                <label>
                  Confirm Password
                </label>

                <div className="password-field">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    {...register(
                      "confirmPassword",
                      {
                        required:
                          "Please confirm password",

                        validate: (value) =>
                          value === password ||
                          "Passwords do not match",
                      }
                    )}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <span className="error">
                    {
                      errors.confirmPassword
                        .message
                    }
                  </span>
                )}

              </div>

            </div>

            <button
              className="primary-button"
              type="button"
              onClick={handleSubmit(nextStep)}
            >
              Continue →
            </button>

            <p className="login-link">
              Already have an account?{" "}

              <span
                onClick={() =>
                  navigate("/login")
                }
              >
                Log in
              </span>
            </p>

          </div>
        )}

        {/* =================================================
            STEP 2
        ================================================= */}

        {step === 2 && (
          <div>

            <h1>
              Tell us about your organization
            </h1>

            <p className="subtitle">
              Step 2 of 3 — this is what we verify before
              approving your account.
            </p>

            <label>
              Organization Name
            </label>

            <input
              placeholder="e.g. Anitha's Rural Clinic"
              {...register(
                "organizationName",
                {
                  required:
                    "Organization name is required",
                }
              )}
            />

            {errors.organizationName && (
              <span className="error">
                {
                  errors.organizationName
                    .message
                }
              </span>
            )}

            <div className="two-columns">

              <div>

                <label>
                  Registration / License No.
                </label>

                <input
                  placeholder="e.g. TN/NGO/2019/00452"
                  {...register(
                    "registrationNumber",
                    {
                      required:
                        "Registration number is required",
                    }
                  )}
                />

                {errors.registrationNumber && (
                  <span className="error">
                    {
                      errors
                        .registrationNumber
                        .message
                    }
                  </span>
                )}

              </div>

              <div>

                <label>
                  Organization Type
                </label>

                <select
                  {...register(
                    "organizationType",
                    {
                      required:
                        "Organization type is required",
                    }
                  )}
                >
                  <option value="">
                    Select
                  </option>

                  <option value="NGO">
                    NGO
                  </option>

                  <option value="CLINIC">
                    Clinic
                  </option>
                </select>

                {errors.organizationType && (
                  <span className="error">
                    {
                      errors
                        .organizationType
                        .message
                    }
                  </span>
                )}

              </div>

            </div>

            <label>
              City / Location
            </label>

            <input
              placeholder="e.g. Coimbatore, Tamil Nadu"
              {...register("location", {
                required:
                  "Location is required",
              })}
            />

            {errors.location && (
              <span className="error">
                {errors.location.message}
              </span>
            )}

            <label>
              Verification Document
            </label>

            <div className="upload-box">

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                {...register(
                  "verificationDocument"
                )}
              />

              <p>
                Upload your license or registration certificate
              </p>

              <small>
                PDF or JPG, up to 10MB
              </small>

            </div>

            <div className="button-row">

              <button
                type="button"
                className="back-button"
                onClick={previousStep}
              >
                ← Back
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleSubmit(nextStep)}
              >
                Continue
              </button>

            </div>

          </div>
        )}

        {/* =================================================
            STEP 3
        ================================================= */}

        {step === 3 && (
          <div>

            <h1>
              Review & submit
            </h1>

            <p className="subtitle">
              Double-check your details — our admin team
              verifies every organization before approval.
            </p>

            <div className="review-list">

              <ReviewItem
                label="CONTACT PERSON"
                value={formData.name}
              />

              <ReviewItem
                label="ORGANIZATION"
                value={
                  formData.organizationName
                }
              />

              <ReviewItem
                label="REGISTRATION NO."
                value={
                  formData.registrationNumber
                }
              />

              <ReviewItem
                label="LOCATION"
                value={formData.location}
              />

              <ReviewItem
                label="ORGANIZATION TYPE"
                value={
                  formData.organizationType
                }
              />

              <ReviewItem
                label="EMAIL"
                value={formData.email}
              />

            </div>

            <div className="notice">

              <strong>
                ⓘ
              </strong>

              <span>
                Your account will be reviewed by our admin team
                before you can access donations — this usually
                takes 24–48 hours.
              </span>

            </div>

            <label className="checkbox">

              <input
                type="checkbox"
                required
              />

              <span>
                I confirm these details are accurate and I'm
                authorized to register this organization.
              </span>

            </label>

            <div className="button-row">

              <button
                type="button"
                className="back-button"
                onClick={previousStep}
                disabled={submitting}
              >
                ← Back
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleSubmit(
                  submitRegistration
                )}
                disabled={submitting}
              >
                {submitting
                  ? "Submitting..."
                  : "Submit for Verification"}
              </button>

            </div>

          </div>
        )}

      </div>

      <style>{`
        .ngo-card {
          width: 100%;
          max-width: 500px;
          background: #fffdfc;
          border-radius: 26px;
          padding: 36px 42px;
          box-shadow: 0 20px 60px rgba(73, 35, 48, 0.10);
        }

        .role-switch {
          display: flex;
          background: #f4e7e4;
          padding: 4px;
          border-radius: 30px;
          margin-bottom: 25px;
        }

        .role-switch button {
          flex: 1;
          border: none;
          padding: 12px;
          border-radius: 25px;
          background: transparent;
          color: #741d39;
          font-weight: 700;
          cursor: pointer;
        }

        .role-switch .active {
          background: #a51f48;
          color: white;
        }

        .steps {
          display: flex;
          align-items: flex-start;
          margin-bottom: 25px;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          min-width: 55px;
        }

        .step span {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1px solid #e3cdd3;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: #b8a4aa;
        }

        .step.active span {
          background: #a51f48;
          border-color: #a51f48;
          color: white;
        }

        .step small {
          color: #aa959d;
          font-weight: 600;
        }

        .step.active small {
          color: #9d2047;
        }

        .line {
          height: 2px;
          background: #e8dadd;
          flex: 1;
          margin-top: 14px;
        }

        .line.active {
          background: #a51f48;
        }

        .ngo-card h1 {
          font-size: 29px;
          margin: 0 0 10px;
        }

        .subtitle {
          color: #765f69;
          line-height: 1.5;
          margin-bottom: 25px;
        }

        .ngo-card label {
          display: block;
          color: #7c203d;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 7px;
        }

        .ngo-card input:not([type="checkbox"]):not([type="file"]),
        .ngo-card select {
          width: 100%;
          padding: 14px;
          border: 1px solid #e8d5da;
          border-radius: 12px;
          margin-bottom: 10px;
          outline: none;
          background: white;
          box-sizing: border-box;
        }

        .ngo-card input:focus,
        .ngo-card select:focus {
          border-color: #a51f48;
        }

        .password-field {
          position: relative;
          margin-bottom: 10px;
        }

        .ngo-card .password-field input {
          margin-bottom: 0;
          padding-right: 44px;
        }

        .ngo-card .password-toggle {
          position: absolute;
          top: 50%;
          right: 10px;
          transform: translateY(-50%);
          display: flex;
          padding: 4px;
          border: none;
          background: transparent;
          color: #7c203d;
          cursor: pointer;
        }

        .two-columns {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .error {
          display: block;
          color: #c62828;
          font-size: 11px;
          margin-top: -5px;
          margin-bottom: 8px;
        }

        .upload-box {
          border: 1px dashed #e2cbd1;
          border-radius: 14px;
          padding: 18px;
          text-align: center;
          margin-bottom: 20px;
        }

        .upload-box input {
          width: 100%;
          margin-bottom: 10px;
        }

        .upload-box p {
          margin: 5px 0;
          font-weight: 700;
          color: #4a303a;
        }

        .upload-box small {
          color: #9d858d;
        }

        .button-row {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .primary-button,
        .back-button {
          flex: 1;
          padding: 14px;
          border-radius: 28px;
          font-weight: 700;
          cursor: pointer;
          font-size: 14px;
        }

        .primary-button {
          border: none;
          background: #a51f48;
          color: white;
        }

        .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .back-button {
          background: white;
          color: #8e1e40;
          border: 1px solid #ead4da;
        }

        .back-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .review-list {
          margin-bottom: 20px;
        }

        .review-item {
          padding: 13px 0;
          border-bottom: 1px solid #eadde1;
        }

        .review-item small {
          display: block;
          color: #8e747d;
          font-size: 10px;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .review-item strong {
          color: #38232d;
          font-size: 14px;
        }

        .notice {
          display: flex;
          gap: 10px;
          background: #f8eae6;
          border: 1px solid #ead5d0;
          border-radius: 14px;
          padding: 14px;
          color: #806a72;
          font-size: 12px;
          line-height: 1.5;
          margin-bottom: 15px;
        }

        .notice strong {
          color: #a51f48;
        }

        .checkbox {
          display: flex !important;
          gap: 8px;
          color: #806c74 !important;
          font-weight: 400 !important;
          line-height: 1.4;
        }

        .checkbox input {
          margin-top: 3px;
        }

        .login-link {
          text-align: center;
          color: #8b727c;
          font-size: 13px;
        }

        .login-link span {
          color: #9d2047;
          font-weight: 700;
          cursor: pointer;
        }

        @media (max-width: 550px) {
          .ngo-card {
            padding: 28px 20px;
          }

          .two-columns {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </AuthLayout>
  );
}

function ReviewItem({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div className="review-item">
      <small>{label}</small>

      <strong>
        {value || "Not provided"}
      </strong>
    </div>
  );
}

export default NgoRegister;