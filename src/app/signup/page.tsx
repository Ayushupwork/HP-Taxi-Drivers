"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ConvertToCabBanner from "@/components/ConvertToCabBanner/ConvertToCabBanner";
import TermsDeclinedModal from "@/components/TermsDeclinedModal/TermsDeclinedModal";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { triggerNotificationEmail } from "@/lib/emailClient";
import { useLanguage } from "@/context/LanguageContext";
import "../login/Auth.css";

function sanitizeTenDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 10);
}

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const nextPath = searchParams.get("next") || "/dashboard";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmEmailSent, setConfirmEmailSent] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState<boolean | null>(null);
  const [showDeclinedModal, setShowDeclinedModal] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) {
        router.replace(nextPath);
      }
    });
    return () => {
      active = false;
    };
  }, [router, nextPath]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (termsAccepted !== true) {
      setErrorMsg(
        isHi
          ? "अकाउंट बनाने के लिए टर्म एंड कंडीशंस और प्राइवेसी पॉलिसी से सहमत होना ज़रूरी है।"
          : "You must agree to the Terms & Conditions and Privacy Policy to create your driver account."
      );
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMsg(
        isHi
          ? "Supabase कॉन्फ़िगर नहीं है। कृपया एडमिन से संपर्क करें।"
          : "Supabase is not configured yet. Please check environment variables."
      );
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const cleanPhone = sanitizeTenDigits(phone);

    if (!trimmedName) {
      setErrorMsg(
        isHi ? "कृपया अपना पूरा नाम लिखें।" : "Please enter your full name."
      );
      return;
    }

    if (!trimmedEmail) {
      setErrorMsg(
        isHi ? "कृपया वैध ईमेल पता लिखें।" : "Please enter a valid email address."
      );
      return;
    }

    if (cleanPhone.length !== 10) {
      setErrorMsg(
        isHi
          ? "कृपया 10 अंकों का सही मोबाइल नंबर लिखें।"
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg(
        isHi
          ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
          : "Password must be at least 6 characters long."
      );
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            phone: cleanPhone,
            terms_accepted: true,
            terms_accepted_at: new Date().toISOString(),
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setSubmitting(false);
        return;
      }

      // Fire welcome email stub (safe no-op if RESEND_API_KEY is not set)
      void triggerNotificationEmail({
        type: "welcome",
        to: trimmedEmail,
        driverName: trimmedName,
      });

      if (data.session) {
        const destination =
          nextPath === "/dashboard" ? "/dashboard?welcome=1" : nextPath;
        router.replace(destination);
        return;
      }

      // Email confirmation required by Supabase project settings
      setConfirmEmailSent(true);
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
          ? "अकाउंट बनाने में समस्या आई। कृपया पुनः प्रयास करें।"
          : "Could not create account. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="driver-auth-main">
      <div className="driver-auth-card">
        <div className="driver-auth-top-bar" />

        <div className="driver-auth-header">
          <span className="driver-auth-pill">
            <UserPlus size={13} />
            <span>
              {isHi
                ? "लॉन्च ऑफ़र — अभी रजिस्ट्रेशन नि:शुल्क"
                : "Free Introductory Access (Launch Offer)"}
            </span>
          </span>
          <h1 className="driver-auth-title">
            {isHi ? "नया ड्राइवर अकाउंट बनाएं" : "Create Driver Account"}
          </h1>
          <p className="driver-auth-subtitle">
            {isHi
              ? "taxihub.in पर अपनी पीली प्लेट टैक्सी जोड़ने और डैशबोर्ड से प्रोफ़ाइल मैनेज करने के लिए साइन अप करें।"
              : "Create your account to register your yellow-plate taxi and manage your photos & phone numbers anytime."}
          </p>
        </div>

        {errorMsg && (
          <div className="driver-auth-alert is-error" role="alert">
            <AlertTriangle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {confirmEmailSent ? (
          <div className="driver-auth-form">
            <div className="driver-auth-alert is-success" role="status">
              <CheckCircle2 size={18} />
              <span>
                {isHi
                  ? `आपका अकाउंट बन गया है! कृपया अपने ईमेल (${email.trim()}) पर भेजे गए वेरिफिकेशन लिंक पर क्लिक करें और फिर लॉगिन करें।`
                  : `Account created! Please check ${email.trim()} to confirm your email address, then sign in below.`}
              </span>
            </div>

            <ConvertToCabBanner forceShow compact />

            <Link
              href={
                nextPath !== "/dashboard"
                  ? `/login?next=${encodeURIComponent(nextPath)}`
                  : "/login"
              }
              className="driver-auth-submit"
            >
              <span>{isHi ? "लॉगिन पेज पर जाएं" : "Proceed to Sign In"}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="driver-auth-form">
            <div className="driver-auth-field">
              <label htmlFor="signup-name">
                {isHi ? "पूरा नाम *" : "Full Name *"}
              </label>
              <div className="driver-auth-input-box">
                <User size={16} className="driver-auth-icon" />
                <input
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isHi ? "जैसे: कुलदीप ठाकुर" : "e.g., Kuldeep Thakur"}
                />
              </div>
            </div>

            <div className="driver-auth-field">
              <label htmlFor="signup-email">
                {isHi ? "ईमेल पता *" : "Email Address *"}
              </label>
              <div className="driver-auth-input-box">
                <Mail size={16} className="driver-auth-icon" />
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isHi ? "आपका ईमेल लिखें" : "driver@example.com"}
                />
              </div>
            </div>

            <div className="driver-auth-field">
              <label htmlFor="signup-phone">
                {isHi ? "मोबाइल नंबर *" : "Phone Number *"}
              </label>
              <div className="driver-auth-input-box has-prefix">
                <span className="driver-auth-prefix">+91</span>
                <input
                  id="signup-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(sanitizeTenDigits(e.target.value))}
                  placeholder={isHi ? "10 अंकों का मोबाइल नंबर" : "10-digit mobile number"}
                />
              </div>
            </div>

            <div className="driver-auth-field">
              <label htmlFor="signup-password">
                {isHi ? "पासवर्ड बनाएं *" : "Create Password *"}
              </label>
              <div className="driver-auth-input-box">
                <Lock size={16} className="driver-auth-icon" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isHi ? "कम से कम 6 अक्षरों का पासवर्ड" : "Minimum 6 characters"
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="driver-auth-eye-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="driver-auth-hint">
                {isHi
                  ? "इसी ईमेल और पासवर्ड से आप कभी भी अपनी टैक्सी प्रोफ़ाइल अपडेट कर सकेंगे।"
                  : "Use this email & password anytime to edit your taxi profile and photos."}
              </span>
            </div>

            {/* Mandatory Bilingual Terms & Privacy Agreement */}
            <div
              className={`driver-auth-terms-box ${
                termsAccepted === true
                  ? "is-agreed"
                  : termsAccepted === false
                  ? "is-declined"
                  : ""
              }`}
            >
              <div className="driver-auth-terms-copy">
                <p>
                  Before creating your account, please read our{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Privacy Policy
                  </Link>
                  . Do you agree to them?
                </p>
                <p>
                  अकाउंट बनाने से पहले कृपया हमारी{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    टर्म एंड कंडीशंस (Terms &amp; Conditions)
                  </Link>{" "}
                  और{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    प्राइवेसी पॉलिसी (Privacy Policy)
                  </Link>{" "}
                  पढ़ लें। क्या आप इनसे सहमत हैं?
                </p>
              </div>

              <div
                className="driver-auth-terms-actions"
                role="group"
                aria-label="Terms and Privacy Agreement"
              >
                <button
                  type="button"
                  aria-pressed={termsAccepted === true}
                  onClick={() => {
                    setTermsAccepted(true);
                    setErrorMsg(null);
                  }}
                  className={`driver-auth-terms-btn is-yes ${
                    termsAccepted === true ? "is-selected" : ""
                  }`}
                >
                  <CheckCircle2 size={15} />
                  <span>Yes / हाँ, मैं सहमत हूँ</span>
                </button>
                <button
                  type="button"
                  aria-pressed={termsAccepted === false}
                  onClick={() => {
                    setTermsAccepted(false);
                    setShowDeclinedModal(true);
                  }}
                  className={`driver-auth-terms-btn is-no ${
                    termsAccepted === false ? "is-selected" : ""
                  }`}
                >
                  <AlertTriangle size={15} />
                  <span>No / नहीं, मैं सहमत नहीं हूँ</span>
                </button>
              </div>

              {termsAccepted === false && (
                <div className="driver-auth-terms-declined" role="alert">
                  <AlertTriangle size={15} />
                  <div>
                    <p>
                      You must agree to the Terms &amp; Conditions and Privacy
                      Policy to create your driver account.
                    </p>
                    <p>
                      अकाउंट बनाने के लिए टर्म एंड कंडीशंस और प्राइवेसी पॉलिसी से
                      सहमत होना ज़रूरी है।
                    </p>
                  </div>
                </div>
              )}
            </div>

            {termsAccepted === true && (
              <button
                type="submit"
                disabled={submitting}
                className="driver-auth-submit"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="driver-auth-spin" />
                    <span>{isHi ? "अकाउंट बन रहा है..." : "Creating Account..."}</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    <span>
                      {isHi
                        ? "ड्राइवर अकाउंट बनाएं"
                        : "Create Driver Account"}
                    </span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            )}
          </form>
        )}

        <div className="driver-auth-footer">
          <p>
            {isHi ? "पहले से अकाउंट मौजूद है?" : "Already have an account?"}{" "}
            <Link
              href={
                nextPath !== "/dashboard"
                  ? `/login?next=${encodeURIComponent(nextPath)}`
                  : "/login"
              }
              className="driver-auth-switch-link"
            >
              {isHi ? "यहाँ लॉगिन करें" : "Sign In"}
            </Link>
          </p>
        </div>
      </div>

      <TermsDeclinedModal
        isOpen={showDeclinedModal}
        onClose={() => setShowDeclinedModal(false)}
      />
    </main>
  );
}

export default function DriverSignupPage() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <Suspense
        fallback={
          <main className="driver-auth-main">
            <div className="driver-auth-card">Loading...</div>
          </main>
        }
      >
        <SignupFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}
