import React, { useEffect, useState } from 'react';
import { SERVICE_NAMES } from '../data/servicesData';
import { getWhatsAppUrl, STUDIO_CONFIG } from '../data/studioConfig';
import { useReveal } from '../hooks/useReveal';
import { submitEnquiry } from '../services/enquiryApi';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from './Icons';

const INITIAL_FORM_STATE = {
  fullName: '',
  phoneNumber: '',
  email: '',
  serviceType: SERVICE_NAMES[0],
  eventDate: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!values.phoneNumber.trim()) {
    errors.phoneNumber = 'Please enter a valid contact phone number.';
  } else if (!PHONE_PATTERN.test(values.phoneNumber.trim())) {
    errors.phoneNumber = 'Phone number must be 7–20 digits and may include +, -, spaces, or ().';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.serviceType) {
    errors.serviceType = 'Please select the photography service you require.';
  }

  if (!values.eventDate) {
    errors.eventDate = 'Please select your preferred event or session date.';
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please share a few details about your event (at least 10 characters).';
  }

  return errors;
}

export default function Contact({ preselectedService }) {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const [panelRef, panelVisible] = useReveal();
  const [formRef, formVisible] = useReveal();

  useEffect(() => {
    if (preselectedService && SERVICE_NAMES.includes(preselectedService)) {
      setFormData((prev) => ({ ...prev, serviceType: preselectedService }));
      setErrors((prev) => ({ ...prev, serviceType: undefined }));
    }
  }, [preselectedService]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmissionResult(null);
    setSubmitError('');

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitEnquiry({
        fullName: formData.fullName.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        email: formData.email.trim(),
        serviceType: formData.serviceType,
        eventDate: formData.eventDate,
        message: formData.message.trim(),
      });

      setSubmissionResult({
        referenceId: response.referenceId,
        message:
          response.message ||
          'Thank you for reaching out! Your enquiry has been received and we will get back to you shortly.',
      });
      setFormData({
        ...INITIAL_FORM_STATE,
        serviceType: formData.serviceType,
      });
      setErrors({});
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors(error.fieldErrors);
      }
      setSubmitError(
        error.message || 'We could not submit your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-divider" aria-hidden="true" />

        <div className="contact-grid">
          <div
            ref={panelRef}
            className={`contact-info-panel reveal${panelVisible ? ' is-visible' : ''}`}
          >
            <p className="section-kicker">Get In Touch</p>
            <h2 id="contact-heading" className="section-title">
              Let&apos;s Capture Your Special Moments.
            </h2>
            <p className="contact-info-lead">
              Have an upcoming event or a special moment you&apos;d love to capture? Get in
              touch with us to discuss your photography requirements and booking details.
            </p>

            <div className="contact-details-list">
              <div className="contact-detail-item">
                <span className="contact-detail-icon">
                  <PhoneIcon />
                </span>
                <div>
                  <span className="contact-detail-label">Phone</span>
                  <p className="contact-detail-value">{STUDIO_CONFIG.contact.phoneDisplay}</p>
                  <p className="contact-placeholder-note">Editable placeholder — update in studioConfig.js</p>
                </div>
              </div>

              <div className="contact-detail-item">
                <span className="contact-detail-icon">
                  <MailIcon />
                </span>
                <div>
                  <span className="contact-detail-label">Email</span>
                  <p className="contact-detail-value">{STUDIO_CONFIG.contact.emailDisplay}</p>
                  <p className="contact-placeholder-note">Editable placeholder — update in studioConfig.js</p>
                </div>
              </div>

              <div className="contact-detail-item">
                <span className="contact-detail-icon">
                  <MapPinIcon />
                </span>
                <div>
                  <span className="contact-detail-label">Studio Address</span>
                  <p className="contact-detail-value">{STUDIO_CONFIG.contact.addressDisplay}</p>
                  <p className="contact-placeholder-note">Editable placeholder — update in studioConfig.js</p>
                </div>
              </div>
            </div>

            <div className="contact-social-actions">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-btn whatsapp-btn"
              >
                <WhatsAppIcon />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={STUDIO_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-btn instagram-btn"
              >
                <InstagramIcon />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          <div
            ref={formRef}
            className={`contact-form-card reveal reveal-delay-1${formVisible ? ' is-visible' : ''}`}
          >
            <h3 className="form-card-heading">Send an Enquiry</h3>
            <p className="form-card-sub">
              Share your occasion, preferred date, and vision—we&apos;ll respond with availability
              and tailored photography packages.
            </p>

            {submissionResult && (
              <div className="form-banner form-banner-success" role="status" aria-live="polite">
                <span className="form-banner-icon">
                  <CheckCircleIcon />
                </span>
                <div>
                  <strong>
                    Enquiry Received
                    {submissionResult.referenceId ? ` (${submissionResult.referenceId})` : ''}
                  </strong>
                  <p>{submissionResult.message}</p>
                </div>
              </div>
            )}

            {submitError && (
              <div className="form-banner form-banner-error" role="alert">
                <span className="form-banner-icon">
                  <AlertCircleIcon />
                </span>
                <div>
                  <strong>Submission Notice</strong>
                  <p>{submitError}</p>
                </div>
              </div>
            )}

            <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row-two">
                <div className="form-field">
                  <label htmlFor="fullName" className="form-label">
                    Full Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`form-input${errors.fullName ? ' has-error' : ''}`}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    required
                  />
                  {errors.fullName && (
                    <span id="fullName-error" className="field-error">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="phoneNumber" className="form-label">
                    Phone Number <span className="required-star">*</span>
                  </label>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Enter your phone number"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className={`form-input${errors.phoneNumber ? ' has-error' : ''}`}
                    aria-invalid={Boolean(errors.phoneNumber)}
                    aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                    required
                  />
                  {errors.phoneNumber && (
                    <span id="phoneNumber-error" className="field-error">
                      {errors.phoneNumber}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row-two">
                <div className="form-field">
                  <label htmlFor="email" className="form-label">
                    Email Address <span className="required-star">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={`form-input${errors.email ? ' has-error' : ''}`}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    required
                  />
                  {errors.email && (
                    <span id="email-error" className="field-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="eventDate" className="form-label">
                    Event Date <span className="required-star">*</span>
                  </label>
                  <input
                    id="eventDate"
                    name="eventDate"
                    type="date"
                    min={todayIso}
                    value={formData.eventDate}
                    onChange={handleChange}
                    className={`form-input${errors.eventDate ? ' has-error' : ''}`}
                    aria-invalid={Boolean(errors.eventDate)}
                    aria-describedby={errors.eventDate ? 'eventDate-error' : undefined}
                    required
                  />
                  {errors.eventDate && (
                    <span id="eventDate-error" className="field-error">
                      {errors.eventDate}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="serviceType" className="form-label">
                  Photography Service Required <span className="required-star">*</span>
                </label>
                <select
                  id="serviceType"
                  name="serviceType"
                  value={formData.serviceType}
                  onChange={handleChange}
                  className={`form-select${errors.serviceType ? ' has-error' : ''}`}
                  aria-invalid={Boolean(errors.serviceType)}
                  aria-describedby={errors.serviceType ? 'serviceType-error' : undefined}
                  required
                >
                  {SERVICE_NAMES.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
                {errors.serviceType && (
                  <span id="serviceType-error" className="field-error">
                    {errors.serviceType}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="message" className="form-label">
                  Message <span className="required-star">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Tell us about your event, location, expected timeline, and any photography ideas you have in mind..."
                  value={formData.message}
                  onChange={handleChange}
                  className={`form-textarea${errors.message ? ' has-error' : ''}`}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  required
                />
                {errors.message && (
                  <span id="message-error" className="field-error">
                    {errors.message}
                  </span>
                )}
              </div>

              <div className="form-submit-row">
                <button
                  type="submit"
                  className="btn btn-coral-on-light"
                  disabled={submitting}
                >
                  <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
                  <ArrowRightIcon />
                </button>
                <span className="form-privacy-note">
                  All fields marked with * are required.
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
