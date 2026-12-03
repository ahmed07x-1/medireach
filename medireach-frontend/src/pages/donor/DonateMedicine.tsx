import { useState } from "react";
import {
  Upload,
  Camera,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DonorLayout from "../../components/DonorLayout";
import { createWorker } from "tesseract.js";
import { API_BASE_URL, getTokenHeaders } from "../../config/api";

function DonateMedicine() {
  const navigate = useNavigate();

  const [medicineName, setMedicineName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [expiryDetected, setExpiryDetected] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* =========================
     PHOTO UPLOAD + AI/OCR
  ========================= */

  const handlePhotoChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccessMessage("");

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoUrl("");
    setExpiryDate("");
    setExpiryDetected(false);
    setAiLoading(true);

    try {
      /*
       * Tesseract OCR reads the medicine image
       * and extracts the visible text.
       */
      const worker = await createWorker("eng");

      const result = await worker.recognize(file);

      const ocrText = result.data.text;

      await worker.terminate();

      /*
       * Send the image + OCR text to the backend.
       *
       * Backend endpoint:
       * POST /api/donor/donations/scan
       */
      const formData = new FormData();

      formData.append("photo", file);
      formData.append("ocrText", ocrText);

      const tokenHeaders = getTokenHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/donor/donations/scan`,
        {
          method: "POST",
          headers: tokenHeaders,
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to scan the medicine photo."
        );
      }

      /*
       * Backend AI/OCR response:
       *
       * medicineName
       * category
       * expiryDate
       * photoUrl
       * flagged
       * flagReason
       * message
       */

      setMedicineName(data.medicineName || "");
      setCategory(data.category || "");

      /*
       * Backend LocalDate can return:
       * 2027-06-30
       *
       * But the HTML month input requires:
       * 2027-06
       */
if (data.expiryDate) {

  setExpiryDate(
    String(data.expiryDate).slice(0, 7)
  );

  setExpiryDetected(true);

} else {

  setExpiryDate("");
  setExpiryDetected(false);

  setError(
    "Expiry date could not be detected from the photo. Please type it exactly as printed on the medicine."
  );
}

      /*
       * Save the actual backend photo URL.
       * This will be stored with the donation.
       */
      if (data.photoUrl) {
        setPhotoUrl(data.photoUrl);
      }

      /*
       * If the backend detects an expired or
       * near-expiry medicine, show its reason.
       */
      if (data.flagged) {
        setError(
          data.flagReason ||
            data.message ||
            "This medicine requires verification."
        );
      }

    } catch (error) {
      console.error("Medicine OCR/AI scan error:", error);

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError(
          "Something went wrong while scanning the medicine photo."
        );
      }
    } finally {
      setAiLoading(false);
    }
  };

  /* =========================
     GET LOGGED-IN DONOR
  ========================= */

  const getLoggedInDonorId = (): number | null => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      const user = JSON.parse(storedUser);

      if (!user.id) {
        return null;
      }

      return Number(user.id);
    } catch (error) {
      console.error("Unable to read logged-in user:", error);
      return null;
    }
  };

  /* =========================
     SUBMIT DONATION
  ========================= */

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setSubmitted(false);

    const donorId = getLoggedInDonorId();

    if (!donorId) {
      setError(
        "Unable to identify the logged-in donor. Please login again."
      );
      return;
    }

    /*
     * Backend quantity is Integer.
     *
     * Example:
     * "2 strips" -> 2
     * "10 tablets" -> 10
     */
    const quantityNumber = parseInt(quantity, 10);

    if (isNaN(quantityNumber) || quantityNumber <= 0) {
      setError(
        "Please enter a valid quantity, for example 2 strips or 10 tablets."
      );
      return;
    }

    if (!medicineName.trim()) {
      setError("Medicine name is required.");
      return;
    }

    if (!category) {
      setError("Please select a medicine category.");
      return;
    }

if (!expiryDate) {
      setError("Please enter the expiry date printed on the medicine.");
      return;
    }

    if (new Date(`${expiryDate}-01T00:00:00`) < new Date(new Date().setHours(0, 0, 0, 0))) {
      setError(
        "This expiry date is too close or already past, so it cannot be donated."
      );
      return;
    }

    if (!location.trim()) {
      setError("Location is required.");
      return;
    }

    /*
     * The medicine photo must first be scanned
     * and stored by the backend.
     */
    if (!photoUrl) {
      setError(
        "Please upload a medicine photo and wait for the AI/OCR scan to complete."
      );
      return;
    }

    /*
     * Convert:
     * 2027-06
     *
     * into:
     * 2027-06-01
     *
     * because backend uses LocalDate.
     */
    const formattedExpiryDate = `${expiryDate}-01`;

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/api/donations?donorId=${donorId}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },

          body: JSON.stringify({
            medicineName: medicineName.trim(),
            category: category,
            quantity: quantityNumber,
            expiryDate: formattedExpiryDate,

            /*
             * Use the backend stored photo URL,
             * not the temporary browser preview URL.
             */
            photoUrl: photoUrl,

            location: location.trim(),
            /* Tell the verifier when the date was typed, not scanned. */
            description: expiryDetected
              ? description.trim()
              : `[Expiry date typed by donor - check against photo] ${description.trim()}`
                  .trim()
                  .slice(0, 1000),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to submit donation."
        );
      }

      console.log(
        "Donation created successfully:",
        data
      );

      setSubmitted(true);

      setSuccessMessage(
        "Your medicine donation has been submitted successfully and is now pending verification."
      );

      /*
       * Clear form after successful submission.
       */
      setMedicineName("");
      setCategory("");
      setQuantity("");
      setExpiryDate("");
      setLocation("");
      setDescription("");
      setPhoto(null);
      setPhotoPreview(null);
      setPhotoUrl("");
      setExpiryDetected(false);

    } catch (error) {
      console.error(
        "Donation submission error:",
        error
      );

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError(
          "Something went wrong while submitting the donation."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <DonorLayout>

      {/* =========================
          BACK BUTTON
      ========================= */}

      <button
        className="back-button"
        onClick={() =>
          navigate("/donor/donations")
        }
      >
        <ArrowLeft size={16} />
        Back to My Donations
      </button>

      {/* =========================
          PAGE HEADER
      ========================= */}

      <section className="page-header">

        <div>

          <p className="eyebrow">
            NEW DONATION
          </p>

          <h1>
            Donate Medicine
          </h1>

          <p className="page-description">
            List a medicine in a minute — our AI
            checks the details as you go.
          </p>

        </div>

      </section>

      {/* =========================
          SUCCESS MESSAGE
      ========================= */}

      {successMessage && (
        <div className="success-message">
          <CheckCircle2 size={20} />

          <div>
            <strong>
              Donation Submitted Successfully
            </strong>

            <p>
              {successMessage}
            </p>
          </div>
        </div>
      )}

      {/* =========================
          ERROR MESSAGE
      ========================= */}

      {error && (
        <div className="error-message">

          <strong>
            Submission Failed
          </strong>

          <p>
            {error}
          </p>

        </div>
      )}

      {/* =========================
          MAIN GRID
      ========================= */}

      <section className="donation-grid">

        {/* =========================
            DONATION FORM
        ========================= */}

        <div className="form-card">

          <form onSubmit={handleSubmit}>

            {/* =========================
                MEDICINE PHOTO
            ========================= */}

            <div className="form-section">

              <h2>
                Medicine Photo
              </h2>

              <p className="section-description">
                Upload a clear photo of the medicine
                & strip
              </p>

              <label
                className={
                  photoPreview
                    ? "upload-box has-photo"
                    : "upload-box"
                }
              >

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />

                {photoPreview ? (

                  <div className="photo-preview">

                    <img
                      src={photoPreview}
                      alt="Medicine preview"
                    />

                    <div className="photo-overlay">
                      <Camera size={20} />
                      Change photo
                    </div>

                  </div>

                ) : (

                  <>

                    <div className="upload-icon">
                      <Upload size={22} />
                    </div>

                    <strong>
                      Upload medicine photo
                    </strong>

                    <span>
                      PNG, JPG up to 10MB
                    </span>

                  </>

                )}

              </label>

              <div className="ai-hint">

                <Sparkles size={15} />

                <span>
                  Our AI reads the name and expiry
                  automatically
                </span>

              </div>

            </div>

            {/* =========================
                MEDICINE DETAILS
            ========================= */}

            <div className="form-section">

              <h2>
                Medicine Details
              </h2>

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Medicine Name
                  </label>

                  <input
                    type="text"
                    value={medicineName}
                    onChange={(event) =>
                      setMedicineName(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Paracetamol"
                    required
                  />

                </div>

                <div className="form-group">

                  <label>
                    Category
                  </label>

                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value
                      )
                    }
                    required
                  >

                    <option value="">
                      Select category
                    </option>

                    <option value="Pain Relief">
                      Pain Relief
                    </option>

                    <option value="Antibiotics">
                      Antibiotics
                    </option>

                    <option value="Cold & Flu">
                      Cold & Flu
                    </option>

                    <option value="Vitamins">
                      Vitamins
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>

              </div>

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Quantity
                  </label>

                  <input
                    type="text"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        event.target.value
                      )
                    }
                    placeholder="e.g. 2 strips"
                    required
                  />

                  <small className="field-hint">
                    Example: 2 strips, 10 tablets
                  </small>

                </div>

                <div className="form-group">

                  <label>
                    Expiry Date
                  </label>

                <input
                  type="month"
                  value={expiryDate}
                  onChange={(event) => {
                    setExpiryDate(event.target.value);
                    setExpiryDetected(false);
                    setError("");
                  }}
                  required
                  disabled={aiLoading}
                />

                </div>

              </div>

              {/* LOCATION */}

              <div className="form-group">

                <label>
                  Location
                </label>

                <input
                  type="text"
                  value={location}
                  onChange={(event) =>
                    setLocation(
                      event.target.value
                    )
                  }
                  placeholder="City, State"
                  required
                />

              </div>

              {/* DESCRIPTION */}

              <div className="form-group">

                <label>

                  Description

                  <span className="optional">
                    Optional
                  </span>

                </label>

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  placeholder="Add any additional information about the medicine..."
                  rows={4}
                />

              </div>

            </div>

            {/* =========================
                SUBMIT
            ========================= */}

            <button
              type="submit"
              className="submit-button"
              disabled={loading || aiLoading}
            >

              {loading ? (

                <>
                  <span className="spinner" />
                  Submitting...
                </>

              ) : submitted ? (

                <>
                  <CheckCircle2 size={18} />
                  Donation Submitted
                </>

              ) : (

                "Submit Donation"

              )}

            </button>

          </form>

        </div>

        {/* =========================
            AI ASSISTANT
        ========================= */}

        <div className="ai-card">

          <div className="ai-header">

            <div className="ai-icon">
              <Sparkles size={20} />
            </div>

            <div>

              <h2>
                AI/OCR Assistant
              </h2>

              <p>
                Automatic medicine verification
              </p>

            </div>

          </div>

          <div className="ai-content">

            {!photo ? (

              <div className="ai-empty">

                <div className="ai-empty-icon">
                  <Camera size={22} />
                </div>

                <h3>
                  Upload a medicine photo
                </h3>

                <p>
                  Our AI will read the medicine
                  name, expiry date and category
                  from your photo.
                </p>

              </div>

            ) : aiLoading ? (

              <div className="ai-empty">

                <div className="ai-empty-icon">
                  <Sparkles size={22} />
                </div>

                <h3>
                  Scanning medicine...
                </h3>

                <p>
                  OCR is reading the medicine
                  name and expiry date.
                </p>

              </div>

            ) : (

              <>

                {/* DETECTED MEDICINE */}

                <div className="detected-item">

                  <span>
                    Detected Medicine
                  </span>

                  <strong>
                    {medicineName ||
                      "Not detected"}
                  </strong>

                </div>

                {/* DETECTED EXPIRY */}

                <div className="detected-item">

                  <span>
                    Detected Expiry
                  </span>

                  <strong>
                    {expiryDetected && expiryDate
                      ? expiryDate.replace(
                          "-",
                          "/"
                        )
                      : "Not detected"}
                  </strong>

                </div>

                {/* CATEGORY */}

                <div className="detected-item">

                  <span>
                    Category
                  </span>

                  <strong>
                    {category ||
                      "Not detected"}
                  </strong>

                </div>

                {/* VALIDATION */}

                {expiryDetected ? (

                  <div className="validation-box">

                    <CheckCircle2 size={18} />

                    <div>

                      <strong>
                        Expiry detected
                      </strong>

                      <p>
                        Expiry date was successfully detected
                        from the medicine photo.
                      </p>

                    </div>

                  </div>

                ) : (

                  <div className="validation-box validation-error">

                    <span className="validation-error-icon">
                      !
                    </span>

                    <div>

                      <strong>
                        Expiry not detected
                      </strong>

                      <p>
                        Type the expiry date in the form. A verifier
                        will check it against the photo.
                      </p>

                    </div>

                  </div>

                )}

              </>

            )}

          </div>

          <div className="ai-footer">

            <Sparkles size={14} />

            <span>
              AI only assists — a human verifier
              still confirms every donation before
              it's matched to an NGO.
            </span>

          </div>

        </div>

      </section>

      <style>{`

        /* =====================
           BACK BUTTON
        ===================== */

        .back-button {
          display: flex;
          align-items: center;
          gap: 7px;
          border: none;
          background: transparent;
          color: #8b727b;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 20px;
          padding: 0;
        }

        .back-button:hover {
          color: #a51f48;
        }



        /* =====================
           PAGE HEADER
        ===================== */

        .page-header {
          margin-bottom: 25px;
        }

        .eyebrow {
          color: #a51f48;
          font-size: 11px;
          letter-spacing: 1.4px;
          font-weight: 800;
          margin: 0 0 8px;
        }

        .page-header h1 {
          margin: 0 0 8px;
          color: #351f29;
          font-size: 34px;
          letter-spacing: -0.5px;
        }

        .page-description {
          margin: 0;
          color: #826d76;
          font-size: 14px;
        }



        /* =====================
           SUCCESS
        ===================== */

        .success-message {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 20px;
          padding: 15px 17px;
          border: 1px solid #cfe6d5;
          border-radius: 12px;
          background: #eef8f0;
          color: #34704b;
        }

        .success-message svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .success-message strong {
          display: block;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .success-message p {
          margin: 0;
          font-size: 11px;
          color: #62836c;
        }



        /* =====================
           ERROR
        ===================== */

        .error-message {
          margin-bottom: 20px;
          padding: 14px 16px;
          border: 1px solid #eccfd6;
          border-radius: 12px;
          background: #fff3f5;
          color: #a51f48;
        }

        .error-message strong {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .error-message p {
          margin: 0;
          font-size: 11px;
          color: #8d5b69;
        }



        /* =====================
           GRID
        ===================== */

        .donation-grid {
          display: grid;
          grid-template-columns:
            minmax(0, 1.45fr)
            minmax(300px, 0.75fr);
          gap: 20px;
          align-items: start;
        }



        /* =====================
           FORM CARD
        ===================== */

        .form-card {
          background: #fffdfc;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          padding: 25px;
        }

        .form-section {
          padding-bottom: 25px;
          margin-bottom: 25px;
          border-bottom: 1px solid #eee4e6;
        }

        .form-section:last-of-type {
          border-bottom: none;
        }

        .form-section h2 {
          margin: 0 0 5px;
          color: #38232d;
          font-size: 16px;
        }

        .section-description {
          margin: 0 0 16px;
          color: #9a858d;
          font-size: 12px;
        }



        /* =====================
           UPLOAD
        ===================== */

        .upload-box {
          min-height: 170px;
          border: 1.5px dashed #d9c4cb;
          border-radius: 14px;
          background: #fffafb;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          cursor: pointer;
          transition: 0.2s;
          overflow: hidden;
        }

        .upload-box:hover {
          border-color: #a51f48;
          background: #fdf5f7;
        }

        .upload-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 10px;
        }

        .upload-box strong {
          color: #4b333c;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .upload-box span {
          color: #a08b93;
          font-size: 10px;
        }



        /* =====================
           PHOTO PREVIEW
        ===================== */

        .photo-preview {
          position: relative;
          width: 100%;
          height: 220px;
        }

        .photo-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-overlay {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: rgba(53, 31, 41, 0.75);
          color: white;
          font-size: 12px;
          font-weight: 700;
        }



        /* =====================
           AI HINT
        ===================== */

        .ai-hint {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 10px;
          color: #8f6875;
          font-size: 11px;
        }

        .ai-hint svg {
          color: #a51f48;
          flex-shrink: 0;
        }



        /* =====================
           FORM FIELDS
        ===================== */

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 15px;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-row .form-group {
          margin-bottom: 0;
        }

        .form-group label {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #4b333c;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 7px;
        }

        .optional {
          color: #aa969e;
          font-weight: 500;
        }

        .field-hint {
          display: block;
          margin-top: 5px;
          color: #a08b93;
          font-size: 9px;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #e1d4d8;
          border-radius: 10px;
          background: #fff;
          color: #46303a;
          padding: 11px 12px;
          font-family: inherit;
          font-size: 12px;
          outline: none;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: #a51f48;
          box-shadow:
            0 0 0 3px
            rgba(165, 31, 72, 0.08);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 90px;
        }

        .form-group input::placeholder,
        .form-group textarea::placeholder {
          color: #b2a2a8;
        }



        /* =====================
           SUBMIT
        ===================== */

        .submit-button {
          width: 100%;
          border: none;
          background: #a51f48;
          color: white;
          padding: 13px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
        }

        .submit-button:hover {
          background: #8e1c40;
        }

        .submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .spinner {
          width: 15px;
          height: 15px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }



        /* =====================
           AI CARD
        ===================== */

        .ai-card {
          background: #fffdfc;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          overflow: hidden;
          position: sticky;
          top: 20px;
        }

        .ai-header {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 20px;
          border-bottom: 1px solid #eee4e6;
        }

        .ai-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ai-header h2 {
          margin: 0 0 3px;
          color: #38232d;
          font-size: 15px;
        }

        .ai-header p {
          margin: 0;
          color: #9a858d;
          font-size: 10px;
        }

        .ai-content {
          padding: 20px;
        }



        /* =====================
           AI EMPTY
        ===================== */

        .ai-empty {
          text-align: center;
          padding: 25px 10px;
        }

        .ai-empty-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: #f8e9ed;
          color: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 12px;
        }

        .ai-empty h3 {
          margin: 0 0 6px;
          color: #46303a;
          font-size: 13px;
        }

        .ai-empty p {
          margin: 0;
          color: #9a858d;
          font-size: 11px;
          line-height: 1.5;
        }



        /* =====================
           DETECTED ITEMS
        ===================== */

        .detected-item {
          padding: 13px 0;
          border-bottom: 1px solid #f0e7e9;
        }

        .detected-item span {
          display: block;
          color: #a08b93;
          font-size: 10px;
          margin-bottom: 4px;
        }

        .detected-item strong {
          color: #4a3039;
          font-size: 13px;
        }



        /* =====================
           VALIDATION
        ===================== */

        .validation-box {
          display: flex;
          gap: 10px;
          margin-top: 16px;
          padding: 13px;
          border-radius: 11px;
          background: #eaf5ed;
          color: #34704b;
        }

        .validation-box svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .validation-box strong {
          display: block;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .validation-box p {
          margin: 0;
          color: #62836c;
          font-size: 10px;
          line-height: 1.4;
        }

                .validation-error {
          background: #fff3f5;
          color: #a51f48;
        }

        .validation-error p {
          color: #8d5b69;
        }

        .validation-error-icon {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #a51f48;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 11px;
          font-weight: 800;
        }



        /* =====================
           AI FOOTER
        ===================== */

        .ai-footer {
          display: flex;
          gap: 7px;
          padding: 15px 20px;
          border-top: 1px solid #eee4e6;
          background: #fcf8f9;
          color: #8d777f;
          font-size: 10px;
          line-height: 1.5;
        }

        .ai-footer svg {
          color: #a51f48;
          flex-shrink: 0;
          margin-top: 1px;
        }



        /* =====================
           RESPONSIVE
        ===================== */

        @media (max-width: 900px) {

          .donation-grid {
            grid-template-columns: 1fr;
          }

          .ai-card {
            position: static;
          }

        }



        @media (max-width: 650px) {

          .page-header h1 {
            font-size: 28px;
          }

          .form-card {
            padding: 18px;
          }

          .form-row {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .form-row .form-group {
            margin-bottom: 15px;
          }

        }

      `}</style>

    </DonorLayout>
  );
}

export default DonateMedicine;