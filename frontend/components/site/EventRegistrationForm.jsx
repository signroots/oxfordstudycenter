import React, { useId, useState } from 'react';
import API_ENDPOINTS from '../../config/endpoints';
import './event-registration.css';

export default function EventRegistrationForm({ eventId, eventTitle, onCancel }) {
  const id = useId();
  const [values, setValues] = useState({ fullName: '', phoneNumber: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (loading) return;
    const fullName = values.fullName.trim();
    const phoneNumber = values.phoneNumber.trim();
    const email = values.email.trim();
    if (!fullName || !phoneNumber) {
      setError('Please enter your name and phone number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_ENDPOINTS.EVENTS.REGISTER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phoneNumber, event: eventId, ...(email ? { email } : {}) }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) throw new Error('This phone number is already registered for this event.');
      if (!response.ok || result.success === false) throw new Error(result.message || 'Unable to register. Please try again.');
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Unable to register. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const change = e => setValues(previous => ({ ...previous, [e.target.name]: e.target.value }));
  if (success) return <div className="ow-registration-success" role="status"><h3>Registration submitted</h3><p>You are registered for {eventTitle}.</p><button type="button" className="ow-registration-secondary" onClick={onCancel}>Close</button></div>;
  return <form className="ow-registration-form" onSubmit={submit}>
    <h3>Register for this event</h3>
    <p>{eventTitle}</p>
    {error && <p className="ow-registration-error" role="alert">{error}</p>}
    <label htmlFor={id + '-name'}>Full name *</label>
    <input id={id + '-name'} name="fullName" value={values.fullName} onChange={change} autoComplete="name" required />
    <label htmlFor={id + '-phone'}>Phone number *</label>
    <input id={id + '-phone'} name="phoneNumber" type="tel" value={values.phoneNumber} onChange={change} autoComplete="tel" required />
    <label htmlFor={id + '-email'}>Email (optional)</label>
    <input id={id + '-email'} name="email" type="email" value={values.email} onChange={change} autoComplete="email" />
    <button type="submit" className="ow-button" disabled={loading}>{loading ? 'Registering…' : 'Submit registration'}</button>
    <button type="button" className="ow-registration-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
  </form>;
}
