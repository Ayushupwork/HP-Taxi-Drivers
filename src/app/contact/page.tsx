"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  PhoneCall,
  RotateCcw,
  Send,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./Contact.css";

interface ContactFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  whatsapp: string;
  email: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  firstName: "",
  lastName: "",
  phone: "",
  whatsapp: "",
  email: "",
  message: "",
};

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export default function ContactPage() {
  const { t } = useLanguage();
  const c = t.contactPage;

  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleChange = (
    field: keyof ContactFormValues,
    nextValue: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (submitError) {
      setSubmitError(null);
    }
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};

    if (!values.firstName.trim()) {
      nextErrors.firstName = c.errors.firstName;
    }
    if (!values.lastName.trim()) {
      nextErrors.lastName = c.errors.lastName;
    }
    if (!values.phone.trim() || !isValidPhone(values.phone)) {
      nextErrors.phone = c.errors.phone;
    }
    if (values.whatsapp.trim() && !isValidPhone(values.whatsapp)) {
      nextErrors.whatsapp = c.errors.whatsapp;
    }
    if (values.email.trim() && !isValidEmail(values.email)) {
      nextErrors.email = c.errors.email;
    }
    if (!values.message.trim()) {
      nextErrors.message = c.errors.message;
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!isSupabaseConfigured) {
      setSubmitError(c.submitErrorMsg);
      return;
    }

    setIsSubmitting(true);
    const senderFirstName = values.firstName.trim();

    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          first_name: senderFirstName,
          last_name: values.lastName.trim(),
          phone: values.phone.trim(),
          whatsapp: values.whatsapp.trim() || null,
          email: values.email.trim() || null,
          message: values.message.trim(),
        },
      ]);

      if (error) {
        setSubmitError(`${c.submitErrorMsg} (${error.message})`);
        setIsSubmitting(false);
        return;
      }

      setValues(INITIAL_VALUES);
      setErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
      setSubmittedName(senderFirstName);
    } catch {
      setSubmitError(c.submitErrorMsg);
      setIsSubmitting(false);
    }
  };

  const handleSendAnother = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
    setSubmittedName(null);
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="contact-page-main">
        {/* Pahadi / Dhauladhar Mountain Top Banner */}
        <PageBanner
          badge={c.bannerBadge}
          badgeIcon={<PhoneCall size={14} />}
          title={c.bannerTitle}
          subtitle={c.bannerSubtitle}
        />

        <section className="contact-body-section">
          <div className="container">
            <div className="contact-two-col-grid">
              {/* Left Side — Contact Details Card (Phone, Email, Address Only) */}
              <aside className="contact-details-card">
                <div className="contact-card-header">
                  <h2 className="contact-card-title">{c.detailsHeading}</h2>
                  <p className="contact-card-subtext">{c.detailsSubtext}</p>
                </div>

                <div className="contact-details-list">
                  {/* 1. Phone */}
                  <a
                    href="tel:+918219743301"
                    className="contact-detail-row is-link"
                  >
                    <span className="contact-detail-icon">
                      <PhoneCall size={19} />
                    </span>
                    <div className="contact-detail-text">
                      <span className="contact-detail-label">
                        {c.phoneLabel}
                      </span>
                      <strong className="contact-detail-value">
                        +91-8219743301
                      </strong>
                    </div>
                    <span className="contact-detail-arrow">
                      <ArrowUpRight size={16} />
                    </span>
                  </a>

                  {/* 2. Email */}
                  <a
                    href="mailto:founder@hptaxidriver.com"
                    className="contact-detail-row is-link"
                  >
                    <span className="contact-detail-icon">
                      <Mail size={19} />
                    </span>
                    <div className="contact-detail-text">
                      <span className="contact-detail-label">
                        {c.emailLabel}
                      </span>
                      <strong className="contact-detail-value">
                        founder@hptaxidriver.com
                      </strong>
                    </div>
                    <span className="contact-detail-arrow">
                      <ArrowUpRight size={16} />
                    </span>
                  </a>

                  {/* 3. Address */}
                  <div className="contact-detail-row is-address">
                    <span className="contact-detail-icon">
                      <MapPin size={19} />
                    </span>
                    <div className="contact-detail-text">
                      <span className="contact-detail-label">
                        {c.addressLabel}
                      </span>
                      <strong className="contact-detail-value is-address-text">
                        {c.addressValue}
                      </strong>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Right Side — Simple Contact Form */}
              <div className="contact-form-card">
                {submittedName ? (
                  <div className="contact-success-state" role="status">
                    <div className="contact-success-icon">
                      <CheckCircle2 size={32} />
                    </div>
                    <h2 className="contact-success-title">
                      {c.thankYouTitle}
                    </h2>
                    <p className="contact-success-desc">{c.thankYouDesc}</p>
                    <button
                      type="button"
                      onClick={handleSendAnother}
                      className="contact-reset-btn"
                    >
                      <RotateCcw size={16} />
                      <span>{c.sendAnotherBtn}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="contact-card-header">
                      <h2 className="contact-card-title">{c.formHeading}</h2>
                      <p className="contact-card-subtext">{c.formSubtext}</p>
                    </div>

                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      className="contact-form-grid"
                    >
                      {/* 1. First Name (Required) */}
                      <div className="contact-field">
                        <label htmlFor="contact-first-name">
                          {c.firstNameLabel}{" "}
                          <span className="contact-req">*</span>
                        </label>
                        <input
                          id="contact-first-name"
                          type="text"
                          required
                          value={values.firstName}
                          onChange={(e) =>
                            handleChange("firstName", e.target.value)
                          }
                          placeholder={c.firstNamePlaceholder}
                          className={errors.firstName ? "has-error" : ""}
                        />
                        {errors.firstName && (
                          <span className="contact-field-error">
                            {errors.firstName}
                          </span>
                        )}
                      </div>

                      {/* 2. Last Name (Required) */}
                      <div className="contact-field">
                        <label htmlFor="contact-last-name">
                          {c.lastNameLabel}{" "}
                          <span className="contact-req">*</span>
                        </label>
                        <input
                          id="contact-last-name"
                          type="text"
                          required
                          value={values.lastName}
                          onChange={(e) =>
                            handleChange("lastName", e.target.value)
                          }
                          placeholder={c.lastNamePlaceholder}
                          className={errors.lastName ? "has-error" : ""}
                        />
                        {errors.lastName && (
                          <span className="contact-field-error">
                            {errors.lastName}
                          </span>
                        )}
                      </div>

                      {/* 3. Phone Number (Required) */}
                      <div className="contact-field">
                        <label htmlFor="contact-phone">
                          {c.phoneInputLabel}{" "}
                          <span className="contact-req">*</span>
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          value={values.phone}
                          onChange={(e) =>
                            handleChange("phone", e.target.value)
                          }
                          placeholder={c.phoneInputPlaceholder}
                          className={errors.phone ? "has-error" : ""}
                        />
                        {errors.phone && (
                          <span className="contact-field-error">
                            {errors.phone}
                          </span>
                        )}
                      </div>

                      {/* 4. WhatsApp Number (Optional) */}
                      <div className="contact-field">
                        <label htmlFor="contact-whatsapp">
                          {c.whatsappLabel}{" "}
                          <span className="contact-opt">
                            {c.whatsappOptionalTag}
                          </span>
                        </label>
                        <input
                          id="contact-whatsapp"
                          type="tel"
                          value={values.whatsapp}
                          onChange={(e) =>
                            handleChange("whatsapp", e.target.value)
                          }
                          placeholder={c.whatsappPlaceholder}
                          className={errors.whatsapp ? "has-error" : ""}
                        />
                        {errors.whatsapp && (
                          <span className="contact-field-error">
                            {errors.whatsapp}
                          </span>
                        )}
                      </div>

                      {/* 5. Email Address (Optional, Full Width) */}
                      <div className="contact-field contact-field-full">
                        <label htmlFor="contact-email">
                          {c.emailInputLabel}{" "}
                          <span className="contact-opt">
                            {c.emailOptionalTag}
                          </span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={values.email}
                          onChange={(e) =>
                            handleChange("email", e.target.value)
                          }
                          placeholder={c.emailInputPlaceholder}
                          className={errors.email ? "has-error" : ""}
                        />
                        {errors.email && (
                          <span className="contact-field-error">
                            {errors.email}
                          </span>
                        )}
                      </div>

                      {/* 6. Message (Textarea, Required, Full Width) */}
                      <div className="contact-field contact-field-full">
                        <label htmlFor="contact-message">
                          {c.messageLabel}{" "}
                          <span className="contact-req">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          required
                          value={values.message}
                          onChange={(e) =>
                            handleChange("message", e.target.value)
                          }
                          placeholder={c.messagePlaceholder}
                          className={errors.message ? "has-error" : ""}
                        />
                        {errors.message && (
                          <span className="contact-field-error">
                            {errors.message}
                          </span>
                        )}
                      </div>

                      {submitError && (
                        <div
                          className="contact-submit-error contact-field-full"
                          role="alert"
                        >
                          <AlertTriangle size={17} />
                          <span>{submitError}</span>
                        </div>
                      )}

                      {/* 7. Submit Button */}
                      <div className="contact-form-actions">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="contact-submit-btn"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 size={16} className="contact-spin" />
                              <span>{c.submittingBtn}</span>
                            </>
                          ) : (
                            <>
                              <Send size={16} />
                              <span>{c.submitBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>

          <SectionRoadTaxi />
        </section>
      </main>

      <Footer />
    </div>
  );
}
