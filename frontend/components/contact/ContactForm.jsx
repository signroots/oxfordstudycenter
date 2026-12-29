import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { COUNTRY_CODES } from "../../utils/countryCodes.mjs";
import API_ENDPOINTS from "../../config/endpoints";
import { DemoDialog, Icon } from "../landing/LandingUI";
import './contact-success-modal.css';

/** Shared by the contact page and header enquiry dialog. */
export default function ContactForm({
  isReview = false,
  course = "",
  compact = false,
}) {
  const messageId = useId();
  const hintId = useId();
  const initial = () => ({
    first_name: "",
    last_name: "",
    email: "",
    country_code: "+91",
    phone_number: "",
    submission_type: isReview ? "review" : "contact",
    subject: course ? "Enquiry about " + course : "",
    description: "",
    rating: 5,
  });
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const submissionRef = useRef(null);
  const countryChanged = useRef(false);
  const successRef = useRef(null);
  const closeSuccess = useCallback(() => {
    setForm(initial());
    setStatus('idle');
    setToast(null);
  }, [isReview, course]);
  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      submission_type: isReview ? "review" : "contact",
    }));
  }, [isReview]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://ipapi.co/json/", { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (
          !controller.signal.aborted &&
          !countryChanged.current &&
          data.country_calling_code
        )
          setForm((previous) => ({
            ...previous,
            country_code: data.country_calling_code,
          }));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);
  useEffect(() => () => submissionRef.current?.abort(), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  const change = (event) => {
    const { name, value } = event.target;
    if (name === "country_code") countryChanged.current = true;
    setForm((previous) => ({ ...previous, [name]: value }));
  };
  const submit = async (event) => {
    event.preventDefault();
    if (submissionRef.current) return;
    if (form.description.length < 10) {
      setError("Message must be at least 10 characters long.");
      return;
    }
    const controller = new AbortController();
    submissionRef.current = controller;
    setStatus("sending");
    setError("");
    setToast(null);
    // Submit immediately, but keep feedback stable for at least three seconds.
    const minimumLoading = new Promise((resolve) => {
      const cancel = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(() => {
        controller.signal.removeEventListener("abort", cancel);
        resolve();
      }, 3000);
      controller.signal.addEventListener("abort", cancel, { once: true });
    });
    const digits = form.phone_number.replace(/\D/g, "");
    const payload = {
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email,
      telephone:
        digits.length >= 5
          ? (form.country_code + form.phone_number)
              .replace(/[^\d+]/g, "")
              .slice(0, 15)
          : "",
      submission_type:
        form.submission_type === "rating" ? "review" : form.submission_type,
      subject: form.subject,
      description: form.description,
    };
    if (form.submission_type === "review" || form.submission_type === "rating")
      payload.rating = Number(form.rating) || 1;
    try {
      const request = (async () => {
        const response = await fetch(API_ENDPOINTS.CONTACT.SUBMIT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(
            "Your message couldn’t be sent. Please try again, or use the contact details below.",
          );
      })();
      const [result] = await Promise.allSettled([request, minimumLoading]);
      if (controller.signal.aborted) return;
      if (result.status === "rejected") throw result.reason;
      setStatus("success");
      setToast({
        type: "success",
        message:
          "Your message was sent successfully. Thank you for contacting OWEOC.",
      });
    } catch (failure) {
      if (controller.signal.aborted) return;
      const message =
        failure.message || "Your message couldn’t be sent. Please try again.";
      setError(message);
      setStatus("error");
      setToast({ type: "error", message });
    } finally {
      if (submissionRef.current === controller) submissionRef.current = null;
    }
  };
  return (
    <>
      {toast && (compact || toast.type !== 'success') && (
        <div className={"ow-contact-toast ow-contact-toast--" + toast.type}>
          <span className="ow-toast-symbol" aria-hidden="true">
            <Icon
              name={toast.type === "success" ? "check" : "mail"}
              size={22}
            />
          </span>
          <p
            role={toast.type === "error" ? "alert" : "status"}
            aria-atomic="true"
          >
            {toast.message}
          </p>
          <button
            type="button"
            className="ow-toast-dismiss"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
      <div
        className={"ow-form-card" + (compact ? " ow-form-card--compact" : "")}
      >
        {status === "success" && !compact ? createPortal(
          <div className="oweoc-home ow-site ow-contact-success-portal">
            <DemoDialog onClose={closeSuccess} label="Message sent">
              <div className="ow-contact-success-overlay" onClick={event => { if (event.target === event.currentTarget) closeSuccess(); }}>
                <div className="ow-contact-success-modal">
                  <button type="button" className="ow-contact-success-close" onClick={closeSuccess} aria-label="Close confirmation"><Icon name="close" size={21} /></button>
                  <span className="ow-square-icon"><Icon name="check" size={32} /></span>
                  <p className="ow-eyebrow">THANK YOU FOR CONNECTING</p>
                  <h2>Message sent.</h2>
                  <p>We’ve received your message. Thank you for reaching out to OWEOC.</p>
                  <button type="button" className="ow-button" onClick={closeSuccess}>Send another message <Icon size={18} /></button>
                </div>
              </div>
            </DemoDialog>
          </div>, document.body
        ) : status === "success" ? (
          <div
            className="ow-contact-success"
            role="status"
            ref={successRef}
            tabIndex={-1}
          >
            <span className="ow-square-icon">
              <Icon name="check" size={36} />
            </span>
            <p className="ow-eyebrow">THANK YOU FOR CONNECTING</p>
            <h2>Message sent.</h2>
            <p>
              We’ve received your message. Thank you for reaching out to OWEOC.
            </p>
            <button
              className="ow-button"
              onClick={() => {
                setForm(initial());
                setStatus("idle");
              }}
            >
              Send another message <Icon size={18} />
            </button>
          </div>
        ) : (
          <>
            {!compact && (
              <>
                <p className="ow-eyebrow">WE’RE HERE TO HELP</p>
                <h2>Send us a Message</h2>
              </>
            )}
            <p className="ow-muted">
              Fields marked <span aria-hidden="true">*</span> are required.
            </p>
            <form
              className="ow-contact-form"
              onSubmit={submit}
              aria-busy={status === "sending"}
            >
              <div className="ow-form-row">
                <label>
                  First name *
                  <input
                    disabled={status === "sending"}
                    name="first_name"
                    autoComplete="given-name"
                    required
                    value={form.first_name}
                    onChange={change}
                    placeholder="Your first name"
                  />
                </label>
                <label>
                  Last name *
                  <input
                    disabled={status === "sending"}
                    name="last_name"
                    autoComplete="family-name"
                    required
                    value={form.last_name}
                    onChange={change}
                    placeholder="Your last name"
                  />
                </label>
              </div>
              <label>
                Email address *
                <input
                  disabled={status === "sending"}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={change}
                  placeholder="you@example.com"
                />
              </label>
              <div className="ow-form-phone">
                <label>
                  Country code
                  <select
                    disabled={status === "sending"}
                    name="country_code"
                    value={form.country_code}
                    onChange={change}
                    autoComplete="tel-country-code"
                  >
                    {!COUNTRY_CODES.some(
                      (country) => country.code === form.country_code,
                    ) && (
                      <option value={form.country_code}>
                        {form.country_code}
                      </option>
                    )}
                    {COUNTRY_CODES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.code} — {country.country}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Phone number <span className="ow-optional">(optional)</span>
                  <input
                    disabled={status === "sending"}
                    type="tel"
                    name="phone_number"
                    autoComplete="tel-national"
                    value={form.phone_number}
                    onChange={change}
                    placeholder="Your phone number"
                  />
                </label>
              </div>
              <div className="ow-form-row">
                <label>
                  Message type *
                  <select
                    disabled={status === "sending"}
                    name="submission_type"
                    value={form.submission_type}
                    onChange={change}
                    required
                  >
                    <option value="contact">Contact / course enquiry</option>
                    <option value="suggestion">Suggestion</option>
                    <option value="review">Review</option>
                    <option value="complaint">Complaint</option>
                    <option value="rating">Rating</option>
                  </select>
                </label>
                {["review", "rating"].includes(form.submission_type) && (
                  <label>
                    Your rating *
                    <select
                      disabled={status === "sending"}
                      name="rating"
                      required
                      value={form.rating}
                      onChange={change}
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>
                          {rating} out of 5
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <label>
                Subject *
                <input
                  disabled={status === "sending"}
                  name="subject"
                  required
                  value={form.subject}
                  onChange={change}
                  placeholder="What would you like to know?"
                />
              </label>
              <div className="ow-form-field">
                <label htmlFor={messageId}>Message *</label>
                <textarea
                  disabled={status === "sending"}
                  id={messageId}
                  name="description"
                  required
                  minLength={10}
                  rows={compact ? 3 : 5}
                  value={form.description}
                  onChange={change}
                  placeholder="Tell us a little more…"
                  aria-describedby={hintId}
                />
              </div>
              <p id={hintId} className="ow-field-hint">
                Please include at least 10 characters.
              </p>
              {error && (
                <p className="ow-form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="ow-button"
                disabled={status === "sending"}
                type="submit"
              >
                {status === "sending"
                  ? "Sending your message…"
                  : "Send Message"}
                {status === "sending" ? (
                  <span className="ow-submit-spinner" aria-hidden="true" />
                ) : (
                  <Icon size={18} />
                )}
              </button>
              <p className="ow-form-privacy">
                Learn how we handle your information in our{" "}
                <Link to="/privacy-and-policy">Privacy Policy</Link>.
              </p>
            </form>
          </>
        )}
      </div>
    </>
  );
}
