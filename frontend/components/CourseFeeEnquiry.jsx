import React, { useState } from "react";
import API_ENDPOINTS from "../config/endpoints";

export default function CourseFeeEnquiry({ courseId, courseTitle, onClose }) {
  const callNumber = (
    import.meta.env.VITE_APP_WHATSAPP_NUMBER || "+919447260668"
  ).replace(/\D/g, "");
  const [values, setValues] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const change = (event) =>
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    const fullName = values.fullName.trim();
    const phoneNumber = values.phoneNumber.trim();
    if (!fullName || !phoneNumber) {
      setError("Please enter your name and phone number.");
      return;
    }
    setLoading(true);
    setError("");
    const email = values.email.trim();
    try {
      const response = await fetch(API_ENDPOINTS.COURSES.FEE_ENQUIRY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phoneNumber,
          ...(email ? { email } : {}),
          course: courseId,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false)
        throw new Error(
          result.message || "Could not submit your enquiry. Please try again.",
        );
      setSuccess(true);
    } catch (err) {
      setError(
        err.message || "Could not submit your enquiry. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="academy-modal-overlay" onClick={onClose}>
      <div
        className="academy-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="academy-modal__close"
          onClick={onClose}
          aria-label="Close fee enquiry"
        >
          &times;
        </button>
        <div className="academy-modal__content">
          {success ? (
            <div className="ow-fee-success" role="status">
              <div className="ow-fee-success-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12 4.5 4.5L19 7" />
                </svg>
              </div>
              <h2 className="academy-modal__title">Enquiry submitted</h2>
              <p className="academy-modal__subtitle">
                We will contact you shortly.
              </p>
              <button
                type="button"
                className="academy-modal__btn academy-modal__btn--primary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <h2 className="academy-modal__title">Course fee enquiry</h2>
              <p className="academy-modal__subtitle">
                Get fee details for <strong>{courseTitle}</strong>.
              </p>
              <form className="academy-modal__form" onSubmit={submit}>
                {error && (
                  <div className="academy-modal__error" role="alert">
                    {error}
                  </div>
                )}
                <div className="academy-modal__form-group">
                  <label
                    className="academy-modal__label"
                    htmlFor="fee-full-name"
                  >
                    Full name *
                  </label>
                  <input
                    className="academy-modal__input"
                    id="fee-full-name"
                    name="fullName"
                    value={values.fullName}
                    onChange={change}
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="academy-modal__form-group">
                  <label className="academy-modal__label" htmlFor="fee-phone">
                    Phone number *
                  </label>
                  <input
                    className="academy-modal__input"
                    id="fee-phone"
                    name="phoneNumber"
                    type="tel"
                    value={values.phoneNumber}
                    onChange={change}
                    autoComplete="tel"
                    required
                  />
                </div>
                <div className="academy-modal__form-group">
                  <label className="academy-modal__label" htmlFor="fee-email">
                    Email (optional)
                  </label>
                  <input
                    className="academy-modal__input"
                    id="fee-email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={change}
                    autoComplete="email"
                  />
                </div>
                <button
                  className="academy-modal__btn academy-modal__btn--primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit enquiry"}
                </button>
              </form>
              {callNumber && (
                <a className="ow-fee-call" href={"tel:+" + callNumber}>
                  Call us directly
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
