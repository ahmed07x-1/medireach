import React, {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  ClipboardList,
  MapPin,
  Plus,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import NgoLayout from "../../components/NgoLayout";

import {
  ngoApi,
} from "../../api/ngoApi";

import type {
  Requirement,
  RequirementRequest,
} from "../../api/ngoApi";

type Priority =
  | "HIGH"
  | "MEDIUM"
  | "LOW";

const PostRequirement: React.FC = () => {
  const navigate = useNavigate();

  const { id } = useParams<{
    id: string;
  }>();

  const editingId = id
    ? Number(id)
    : null;

  const isEditing =
    editingId !== null &&
    Number.isFinite(editingId);

  const [medicineName, setMedicineName] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [quantity, setQuantity] =
    useState("");

  const [priority, setPriority] =
    useState<Priority>("MEDIUM");

  const [notes, setNotes] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [loadingRequirement, setLoadingRequirement] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  /*
   * ============================================================
   * LOAD EXISTING REQUIREMENT WHEN EDITING
   * ============================================================
   */

  useEffect(() => {
    if (!isEditing || editingId === null) {
      return;
    }

    const loadRequirement = async () => {
      try {
        setLoadingRequirement(true);
        setError("");

        const requirements =
          await ngoApi.getRequirements();

        const requirement =
          requirements.find(
            (item) =>
              item.id === editingId
          );

        if (!requirement) {
          throw new Error(
            "Requirement not found."
          );
        }

        setMedicineName(
          requirement.medicineName
        );

        setCategory(
          requirement.category
        );

        setQuantity(
          String(requirement.quantity)
        );

        setPriority(
          requirement.priority
        );

        setNotes(
          requirement.notes || ""
        );
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load requirement."
        );
      } finally {
        setLoadingRequirement(false);
      }
    };

    loadRequirement();
  }, [
    editingId,
    isEditing,
  ]);

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setMessage("");
    setError("");

    const trimmedMedicine =
      medicineName.trim();

    const trimmedCategory =
      category.trim();

    const numericQuantity =
      Number(quantity);

    if (!trimmedMedicine) {
      setError(
        "Medicine name is required."
      );
      return;
    }

    if (!trimmedCategory) {
      setError(
        "Category is required."
      );
      return;
    }

    if (
      !Number.isFinite(numericQuantity) ||
      numericQuantity <= 0
    ) {
      setError(
        "Quantity must be greater than zero."
      );
      return;
    }

    const body: RequirementRequest = {
      medicineName:
        trimmedMedicine,

      category:
        trimmedCategory,

      quantity:
        numericQuantity,

      priority,

      notes:
        notes.trim(),

      status: "ACTIVE",
    };

    try {
      setLoading(true);

      if (
        isEditing &&
        editingId !== null
      ) {
        await ngoApi.updateRequirement(
          editingId,
          body
        );

        setMessage(
          "Requirement updated successfully."
        );
      } else {
        await ngoApi.createRequirement(
          body
        );

        setMessage(
          "Requirement posted successfully."
        );
      }

      /*
       * Do not create a fake local requirement.
       *
       * The database is the source of truth.
       */

      setMedicineName("");
      setCategory("");
      setQuantity("");
      setPriority("MEDIUM");
      setNotes("");
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save requirement."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/ngo/requirements");
  };

  return (
    <NgoLayout>
      <div className="requirement-page">
        <div className="page-header">
          <button
            className="back-button"
            onClick={() =>
              navigate("/ngo/requirements")
            }
          >
            <ArrowLeft size={18} />

            Back to Requirements
          </button>

          <h1>
            {isEditing
              ? "Edit Requirement"
              : "Post a New Requirement"}
          </h1>

          <p>
            Add the medicines your organization currently needs.
          </p>
        </div>

        {loadingRequirement ? (
          <div className="loading-card">
            <RefreshCw
              size={30}
              className="spinning"
            />

            <p>
              Loading requirement...
            </p>
          </div>
        ) : (
          <div className="form-card">
            <div className="section-heading">
              <div className="heading-icon">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2>
                  Medicine Requirement
                </h2>

                <p>
                  Enter the medicine details required by your organization.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
            >
              <div className="form-grid">
                {/* MEDICINE */}
                <div className="form-group">
                  <label>
                    Medicine Name{" "}
                    <span>*</span>
                  </label>

                  <input
                    type="text"
                    value={medicineName}
                    onChange={(event) =>
                      setMedicineName(
                        event.target.value
                      )
                    }
                    placeholder="Enter medicine name"
                  />
                </div>

                {/* CATEGORY */}
                <div className="form-group">
                  <label>
                    Category{" "}
                    <span>*</span>
                  </label>

                  {/*
                   * Category is a normal text field because
                   * your backend does not provide a category
                   * master/lookup endpoint.
                   *
                   * Therefore we don't hardcode fake categories.
                   */}
                  <input
                    type="text"
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value
                      )
                    }
                    placeholder="Enter category"
                  />
                </div>

                {/* QUANTITY */}
                <div className="form-group">
                  <label>
                    Quantity Needed{" "}
                    <span>*</span>
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        event.target.value
                      )
                    }
                    placeholder="Enter quantity"
                  />
                </div>

                {/* PRIORITY */}
                <div className="form-group">
                  <label>
                    Priority
                  </label>

                  <div className="priority-options">
                    <button
                      type="button"
                      className={`priority-button high ${
                        priority === "HIGH"
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        setPriority("HIGH")
                      }
                    >
                      High
                    </button>

                    <button
                      type="button"
                      className={`priority-button medium ${
                        priority === "MEDIUM"
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        setPriority("MEDIUM")
                      }
                    >
                      Medium
                    </button>

                    <button
                      type="button"
                      className={`priority-button low ${
                        priority === "LOW"
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        setPriority("LOW")
                      }
                    >
                      Low
                    </button>
                  </div>
                </div>

                {/* NOTES */}
                <div className="form-group full">
                  <label>
                    Notes for Donors
                  </label>

                  <textarea
                    value={notes}
                    onChange={(event) =>
                      setNotes(
                        event.target.value
                      )
                    }
                    placeholder="Add additional information..."
                    rows={5}
                  />
                </div>
              </div>

              {/* LOCATION */}
              <div className="address-box">
                <div className="address-icon">
                  <MapPin size={19} />
                </div>

                <div>
                  <strong>
                    Organization location
                  </strong>

                  <p>
                    Your organization profile location is used by the backend.
                  </p>

                  <small>
                    No location is hardcoded on this page.
                  </small>
                </div>
              </div>

              {/* SUCCESS */}
              {message && (
                <div className="form-message success">
                  <CheckCircle size={17} />

                  {message}
                </div>
              )}

              {/* ERROR */}
              {error && (
                <div className="form-message error">
                  {error}
                </div>
              )}

              {/* BUTTONS */}
              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={
                    handleCancel
                  }
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="post-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="spinning"
                      />

                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />

                      {isEditing
                        ? "Update Requirement"
                        : "Post Requirement"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <style>{`
        .requirement-page {
          max-width: 1050px;
          margin: 0 auto;
          padding: 28px;
          color: #3f2931;
        }

        .page-header {
          margin-bottom: 24px;
        }

        .back-button {
          border: none;
          background: transparent;
          color: #a92d52;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          margin-bottom: 18px;
        }

        .page-header h1 {
          margin: 0 0 7px;
          font-size: 30px;
        }

        .page-header p {
          margin: 0;
          color: #7c6870;
          font-size: 14px;
        }

        .form-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          padding: 25px;
        }

        .loading-card {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 18px;
          padding: 60px;
          text-align: center;
          color: #a92d52;
        }

        .loading-card p {
          color: #806c73;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: 11px;
          padding-bottom: 20px;
          border-bottom: 1px solid #eee4e7;
          margin-bottom: 22px;
        }

        .heading-icon {
          width: 42px;
          height: 42px;
          border-radius: 11px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .section-heading h2 {
          margin: 0 0 4px;
          font-size: 18px;
        }

        .section-heading p {
          margin: 0;
          color: #806c73;
          font-size: 12px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #4c3941;
        }

        .form-group label span {
          color: #a92d52;
        }

        .form-group input,
        .form-group textarea {
          border: 1px solid #dfd2d7;
          border-radius: 9px;
          padding: 11px 12px;
          font-size: 13px;
          outline: none;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          border-color: #a92d52;
        }

        .form-group textarea {
          resize: vertical;
        }

        .priority-options {
          display: flex;
          gap: 7px;
        }

        .priority-button {
          flex: 1;
          border: 1px solid #dfd2d7;
          background: white;
          padding: 10px;
          border-radius: 9px;
          cursor: pointer;
          font-weight: 700;
          font-size: 12px;
        }

        .priority-button.high.selected {
          background: #fcecef;
          border-color: #bd394f;
          color: #bd394f;
        }

        .priority-button.medium.selected {
          background: #fff6e6;
          border-color: #a86f17;
          color: #a86f17;
        }

        .priority-button.low.selected {
          background: #edf7f0;
          border-color: #397453;
          color: #397453;
        }

        .address-box {
          display: flex;
          gap: 12px;
          margin-top: 22px;
          padding: 16px;
          border-radius: 12px;
          background: #fcf8f9;
          border: 1px solid #eadfe2;
        }

        .address-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #faedf1;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .address-box strong {
          font-size: 13px;
        }

        .address-box p {
          margin: 4px 0;
          color: #59464e;
          font-size: 12px;
        }

        .address-box small {
          color: #89757d;
          font-size: 11px;
        }

        .form-message {
          margin-top: 18px;
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .form-message.success {
          background: #edf7f0;
          color: #397453;
          border: 1px solid #cfe5d5;
        }

        .form-message.error {
          background: #fff1f3;
          color: #a92d52;
          border: 1px solid #f0cbd4;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 22px;
        }

        .cancel-button,
        .post-button {
          border-radius: 9px;
          padding: 10px 15px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .cancel-button {
          border: 1px solid #dfd2d7;
          background: white;
          color: #765f68;
        }

        .post-button {
          border: none;
          background: #a92d52;
          color: white;
        }

        button:disabled {
          opacity: .6;
          cursor: default;
        }

        @media (max-width: 700px) {
          .requirement-page {
            padding: 18px 14px;
          }

          .form-card {
            padding: 18px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-group.full {
            grid-column: auto;
          }

          .priority-options {
            flex-direction: column;
          }

          .form-actions {
            flex-direction: column-reverse;
          }

          .form-actions button {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </NgoLayout>
  );
};

export default PostRequirement;