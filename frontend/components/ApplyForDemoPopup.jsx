import React, { useState, useEffect, useRef } from 'react';
import API_ENDPOINTS from '../config/endpoints';

import { COUNTRY_CODES } from '../utils/countryCodes.mjs';


export default function ApplyForDemoPopup({ courses = [], onClose }) {
    const [formData, setFormData] = useState({
        course_id: '',
        student_name: '',
        student_email: '',
        student_phone: '',
        country_code: '+91'
    });
    const countryWasEdited = useRef(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [enrolledData, setEnrolledData] = useState(null);

    // Auto-detect country code
    useEffect(() => {
        const controller = new AbortController();
        fetch('https://ipapi.co/json/', { signal: controller.signal })
            .then(response => response.json())
            .then(data => {
                if (!controller.signal.aborted && !countryWasEdited.current && data.country_calling_code) {
                    setFormData(previous => ({ ...previous, country_code: data.country_calling_code }));
                }
            }).catch(() => {});
        return () => controller.abort();
    }, []);



    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'country_code') countryWasEdited.current = true;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.course_id) {
            setError('Please select a course for demo.');
            return;
        }
        setLoading(true);
        setError(null);

        const fullPhone = `${formData.country_code}${formData.student_phone}`.replace(/[^\d+]/g, '');

        // Build payload expected by DEMO endpoint
        const payload = {
            fullName: formData.student_name,
            email: formData.student_email,
            phoneNumber: fullPhone,
            course: courses.find(c => c.id === formData.course_id)?.title || formData.course_id
        };

        try {
            const response = await fetch(API_ENDPOINTS.DEMO.POST || API_ENDPOINTS.DEMO.GET, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
                    throw new Error(data.errors[0].message);
                }
                throw new Error(data.message || 'Something went wrong. Please try again.');
            }

            // Store response but also keep submitted values for display
            setEnrolledData({ ...payload, ...data });
            setSuccess(true);
        } catch (err) {
            console.error('Apply for demo error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const selectedCourse = courses.find(c => c.id === formData.course_id);
    const courseDisplayName = selectedCourse ? (selectedCourse.title || selectedCourse.name || selectedCourse.id) : '';

    if (success) {
        return (
            <div className="academy-modal-overlay" onClick={onClose}>
                <div className="academy-modal academy-modal--success" onClick={e => e.stopPropagation()}>
                    <button type="button" className="academy-modal__close" onClick={onClose} aria-label="Close demo form">&times;</button>
                    <div className="academy-modal__content" role="status">
                        <div className="academy-modal__success-icon">✓</div>
                        <h2 className="academy-modal__title">Demo Request Submitted!</h2>
                        <p className="academy-modal__subtitle">You have successfully applied for a demo of <strong>{courseDisplayName}</strong>.</p>

                        <div className="academy-enrolled-details">
                            <h3>Your Details:</h3>
                            <div className="academy-enrolled-details__grid">
                                <div className="academy-enrolled-details__item">
                                    <span className="label">Name:</span>
                                    <span className="value">{enrolledData?.fullName}</span>
                                </div>
                                <div className="academy-enrolled-details__item">
                                    <span className="label">Email:</span>
                                    <span className="value">{enrolledData?.email}</span>
                                </div>
                                <div className="academy-enrolled-details__item">
                                    <span className="label">Phone:</span>
                                    <span className="value">{enrolledData?.phoneNumber}</span>
                                </div>
                            </div>
                        </div>

                        <button className="academy-modal__btn academy-modal__btn--primary" style={{ marginTop: '24px' }} onClick={onClose}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="academy-modal-overlay" onClick={onClose}>
            <div className="academy-modal" onClick={e => e.stopPropagation()}>
                <button type="button" className="academy-modal__close" onClick={onClose} aria-label="Close demo form">&times;</button>
                <div className="academy-modal__content">
                    <h2 className="academy-modal__title">Apply for Demo</h2>
                    <p className="academy-modal__subtitle">Choose a course and fill in your details to request a demo.</p>

                    <form className="academy-modal__form" onSubmit={handleSubmit}>
                        {error && <div className="academy-modal__error" role="alert">{error}</div>}

                        <div className="academy-modal__form-group">
                            <label htmlFor="course_id" className="academy-modal__label">Choose course for demo <span className="required-asterisk">*</span></label>
                            <select
                                id="course_id"
                                name="course_id"
                                className="academy-modal__input"
                                value={formData.course_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a course</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title || c.name || c.id}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="academy-modal__form-group">
                            <label htmlFor="student_name" className="academy-modal__label">Full Name <span className="required-asterisk">*</span></label>
                            <input
                                type="text"
                                id="student_name"
                                name="student_name"
                                className="academy-modal__input"
                                placeholder="Enter your full name"
                                value={formData.student_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="academy-modal__form-group">
                            <label htmlFor="student_email" className="academy-modal__label">Email Address <span className="required-asterisk">*</span></label>
                            <input
                                type="email"
                                id="student_email"
                                name="student_email"
                                className="academy-modal__input"
                                placeholder="Enter your email"
                                value={formData.student_email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="academy-modal__form-group">
                            <label htmlFor="student_phone" className="academy-modal__label">Phone Number <span className="required-asterisk">*</span></label>
                            <div className="academy-phone-input-group">
                                <select
                                    name="country_code"
                                    aria-label="Phone country code"
                                    className="academy-modal__input ow-country-select"
                                    value={formData.country_code}
                                    onChange={handleChange}
                                >
                                    {!COUNTRY_CODES.some(c => c.code === formData.country_code) && <option value={formData.country_code}>{formData.country_code}</option>}
                                    {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.country}</option>)}
                                </select>

                                <input
                                    type="tel"
                                    id="student_phone"
                                    name="student_phone"
                                    className="academy-modal__input"
                                    placeholder="Enter your phone number"
                                    value={formData.student_phone}
                                    onChange={handleChange}
                                    required
                                    style={{ flex: 1 }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`academy-modal__btn academy-modal__btn--primary ${loading ? 'is-loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? 'Submitting...' : 'Submit Application'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
