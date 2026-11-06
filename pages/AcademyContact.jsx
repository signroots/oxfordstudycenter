import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAcademyData } from '../context/AcademyContext';
import { getPrimaryDisplayContact } from '../utils/academyUtils';
import { COUNTRY_CODES } from '../utils/countryCodes.mjs';
import API_ENDPOINTS from '../config/endpoints';
import { PageFrame, PageHero } from '../components/site/PageFrame';
import { Icon } from '../components/landing/LandingUI';

export default function AcademyContact() {
  const { allData } = useAcademyData();
  const [params] = useSearchParams();
  const isReview = params.get('type') === 'review';
  const initial = () => ({ first_name: '', last_name: '', email: '', country_code: '+91', phone_number: '', submission_type: isReview ? 'review' : 'contact', subject: params.get('course') ? 'Enquiry about ' + params.get('course') : '', description: '', rating: 5 });
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const submissionRef = useRef(null);
  const countryChanged = useRef(false);
  const successRef = useRef(null);
  const { phone, email } = getPrimaryDisplayContact(allData);
  const address = allData?.shop_details?.address || 'Khadeeja Building, Nilambur Road, Wandoor';
  const faqs = (Array.isArray(allData?.faqs || allData?.faq) ? allData.faqs || allData.faq : []).filter(item => item.status !== 'inactive');
  useEffect(() => { setForm(previous => ({ ...previous, submission_type: isReview ? 'review' : 'contact' })); }, [isReview]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('https://ipapi.co/json/', { signal: controller.signal }).then(response => response.json()).then(data => {
      if (!controller.signal.aborted && !countryChanged.current && data.country_calling_code) setForm(previous => ({ ...previous, country_code: data.country_calling_code }));
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => { if (status === 'success') successRef.current?.focus(); }, [status]);
  useEffect(() => () => submissionRef.current?.abort(), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  const change = event => { const { name, value } = event.target; if (name === 'country_code') countryChanged.current = true; setForm(previous => ({ ...previous, [name]: value })); };
  const submit = async event => {
    event.preventDefault();
    if (submissionRef.current) return;
    if (form.description.length < 10) { setError('Message must be at least 10 characters long.'); return; }
    const controller = new AbortController();
    submissionRef.current = controller;
    setStatus('sending'); setError(''); setToast(null);
    // Submit immediately, but keep feedback stable for at least three seconds.
    const minimumLoading = new Promise(resolve => {
      const cancel = () => { clearTimeout(timer); resolve(); };
      const timer = setTimeout(() => {
        controller.signal.removeEventListener('abort', cancel);
        resolve();
      }, 3000);
      controller.signal.addEventListener('abort', cancel, { once: true });
    });
    const digits = form.phone_number.replace(/\D/g, '');
    const payload = { first_name: form.first_name, last_name: form.last_name, email: form.email,
      telephone: digits.length >= 5 ? (form.country_code + form.phone_number).replace(/[^\d+]/g, '').slice(0, 15) : '',
      submission_type: form.submission_type === 'rating' ? 'review' : form.submission_type,
      subject: form.subject, description: form.description };
    if (form.submission_type === 'review' || form.submission_type === 'rating') payload.rating = Number(form.rating) || 1;
    try {
      const request = (async () => {
        const response = await fetch(API_ENDPOINTS.CONTACT.SUBMIT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: controller.signal });
        if (!response.ok) throw new Error('Your message couldn’t be sent. Please try again, or use the contact details below.');
      })();
      const [result] = await Promise.allSettled([request, minimumLoading]);
      if (controller.signal.aborted) return;
      if (result.status === 'rejected') throw result.reason;
      setStatus('success');
      setToast({ type: 'success', message: 'Your message was sent successfully. Thank you for contacting OWEOC.' });
    } catch (failure) {
      if (controller.signal.aborted) return;
      const message = failure.message || 'Your message couldn’t be sent. Please try again.';
      setError(message); setStatus('error');
      setToast({ type: 'error', message });
    } finally {
      if (submissionRef.current === controller) submissionRef.current = null;
    }
  };
  return <PageFrame title={isReview ? 'Share Your Experience' : 'Contact & Enquiries'} description="Ask about OWEOC programmes, send an enquiry, or share your experience. Connect with our team in Wandoor, Kerala.">
    <PageHero eyebrow="A CONVERSATION IS A GOOD BEGINNING" title={isReview ? <>Your story could<br /><span className="ow-blue">inspire someone.</span></> : <>Your next chapter.<br /><span className="ow-blue">Let’s talk about it.</span></>} description={isReview ? 'Tell us about your experience at OWEOC. Your feedback helps our community grow.' : 'Have a course in mind, or just a little curiosity? Our team is here to help you find your direction.'} breadcrumbs={[{ label: 'Contact' }]} icon="people" />
    {toast && <div className={'ow-contact-toast ow-contact-toast--' + toast.type}>
      <span className="ow-toast-symbol" aria-hidden="true"><Icon name={toast.type === 'success' ? 'check' : 'mail'} size={22} /></span>
      <p role={toast.type === 'error' ? 'alert' : 'status'} aria-atomic="true">{toast.message}</p>
      <button type="button" className="ow-toast-dismiss" aria-label="Dismiss notification" onClick={() => setToast(null)}><Icon name="close" size={18} /></button>
    </div>}
    <section className="ow-section"><div className="ow-container ow-contact-layout">
      <div className="ow-form-card">{status === 'success' ? <div className="ow-contact-success" role="status" ref={successRef} tabIndex={-1}><span className="ow-square-icon"><Icon name="check" size={36} /></span><p className="ow-eyebrow">THANK YOU FOR CONNECTING</p><h2>Message sent.</h2><p>We’ve received your message. Thank you for reaching out to OWEOC.</p><button className="ow-button" onClick={() => { setForm(initial()); setStatus('idle'); }}>Send another message <Icon size={18} /></button></div> : <>
        <p className="ow-eyebrow">WE’RE HERE TO HELP</p><h2>Send us a Message</h2><p className="ow-muted">Fields marked <span aria-hidden="true">*</span> are required.</p>
        <form className="ow-contact-form" onSubmit={submit} aria-busy={status === 'sending'}>
          <div className="ow-form-row"><label>First name *<input disabled={status === 'sending'} name="first_name" autoComplete="given-name" required value={form.first_name} onChange={change} placeholder="Your first name" /></label><label>Last name *<input disabled={status === 'sending'} name="last_name" autoComplete="family-name" required value={form.last_name} onChange={change} placeholder="Your last name" /></label></div>
          <label>Email address *<input disabled={status === 'sending'} type="email" name="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@example.com" /></label>
          <div className="ow-form-phone"><label>Country code<select disabled={status === 'sending'} name="country_code" value={form.country_code} onChange={change} autoComplete="tel-country-code">{!COUNTRY_CODES.some(country => country.code === form.country_code) && <option value={form.country_code}>{form.country_code}</option>}{COUNTRY_CODES.map(country => <option key={country.code} value={country.code}>{country.code} — {country.country}</option>)}</select></label><label>Phone number <span className="ow-optional">(optional)</span><input disabled={status === 'sending'} type="tel" name="phone_number" autoComplete="tel-national" value={form.phone_number} onChange={change} placeholder="Your phone number" /></label></div>
          <div className="ow-form-row"><label>Message type *<select disabled={status === 'sending'} name="submission_type" value={form.submission_type} onChange={change} required><option value="contact">Contact / course enquiry</option><option value="suggestion">Suggestion</option><option value="review">Review</option><option value="complaint">Complaint</option><option value="rating">Rating</option></select></label>{['review', 'rating'].includes(form.submission_type) && <label>Your rating *<select disabled={status === 'sending'} name="rating" required value={form.rating} onChange={change}>{[5, 4, 3, 2, 1].map(rating => <option key={rating} value={rating}>{rating} out of 5</option>)}</select></label>}</div>
          <label>Subject *<input disabled={status === 'sending'} name="subject" required value={form.subject} onChange={change} placeholder="What would you like to know?" /></label>
          <div className="ow-form-field"><label htmlFor="ow-contact-message">Message *</label><textarea disabled={status === 'sending'} id="ow-contact-message" name="description" required minLength={10} rows={5} value={form.description} onChange={change} placeholder="Tell us a little more…" aria-describedby="ow-message-hint" /></div><p id="ow-message-hint" className="ow-field-hint">Please include at least 10 characters.</p>
          {error && <p className="ow-form-error" role="alert">{error}</p>}
          <button className="ow-button" disabled={status === 'sending'} type="submit">{status === 'sending' ? 'Sending your message…' : 'Send Message'}{status === 'sending' ? <span className="ow-submit-spinner" aria-hidden="true" /> : <Icon size={18} />}</button><p className="ow-form-privacy">Learn how we handle your information in our <Link to="/academy/privacy-and-policy">Privacy Policy</Link>.</p>
        </form></>}
      </div>
      <aside className="ow-contact-aside"><div className="ow-contact-note"><Icon name="sparkle" size={42} /><p className="ow-eyebrow">LET’S FIND YOUR DIRECTION</p><h2>A question today.<br />A possibility tomorrow.</h2><p>Ask about programmes, learning modes, admissions, or the next step in your application.</p></div><div className="ow-contact-details"><h2>Come say hello.</h2>{phone && <a href={'tel:' + phone.replace(/\s/g, '')}><Icon name="phone" /><span>Give us a call<strong>{phone}</strong></span><Icon name="diagonal" size={18} /></a>}{email && <a href={'mailto:' + email}><Icon name="mail" /><span>Drop us a line<strong>{email}</strong></span><Icon name="diagonal" size={18} /></a>}<div><Icon name="pin" /><span>Visit OWEOC<strong>{address}</strong></span></div><Link className="ow-text-link" to="/academy/courses">Explore courses first <Icon size={18} /></Link></div></aside>
    </div></section>
    {faqs.length > 0 && <section className="ow-section ow-soft-section"><div className="ow-container ow-narrow"><p className="ow-eyebrow">A LITTLE CLARITY</p><h2 className="ow-page-section-title">Your questions, answered.</h2><div className="ow-faqs">{faqs.map((faq, index) => <details key={faq._id || index}><summary>{faq.question || faq.title}</summary><p>{faq.answer || faq.description}</p></details>)}</div></div></section>}
  </PageFrame>;
}
