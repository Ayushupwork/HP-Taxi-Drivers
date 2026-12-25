"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "../login/Auth.css";

export default function ForgotPasswordPage() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(
        isHi
          ? "Supabase कॉन्फ़िगर नहीं है। कृपया एडमिन से संपर्क करें।"
          : "Supabase is not configured yet. Please check environment variables."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg(
        isHi ? "कृपया अपना ईमेल पता दर्ज करें।" : "Please enter your email address."
      );
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/dashboard?tab=security`
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        redirectTo ? { redirectTo } : undefined
      );

      if (error) {
        setErrorMsg(error.message);
        setSubmitting(false);
        return;
      }

      setSentSuccess(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
          ? "रीसेट लिंक भेजने में समस्या आई।"
          : "Failed to send password reset email."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />

      <main className="driver-auth-main">
        <div className="driver-auth-card">
          <div className="driver-auth-top-bar" />

          <div className="driver-auth-header">
            <span className="driver-auth-pill">
              <KeyRound size={13} />
              <span>{isHi ? "पासवर्ड रीसेट" : "Password Recovery"}</span>
            </span>
            <h1 className="driver-auth-title">
              {isHi ? "पासवर्ड रीसेट करें" : "Reset Your Password"}
            </h1>
            <p className="driver-auth-subtitle">
              {isHi
                ? "अपना पंजीकृत ईमेल पता लिखें। हम आपको नया पासवर्ड बनाने के लिए सुरक्षित लिंक भेजेंगे।"
                : "Enter your registered driver email and we will send you a secure link to set a new password."}
            </p>
          </div>

          {errorMsg && (
            <div className="driver-auth-alert is-error" role="alert">
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {sentSuccess ? (
            <div className="driver-auth-form">
              <div className="driver-auth-alert is-success" role="status">
                <CheckCircle2 size={18} />
                <span>
                  {isHi
                    ? `पासवर्ड रीसेट लिंक ${email.trim()} पर भेज दिया गया है। कृपया अपना इनबॉक्स (और स्पैम फ़ोल्डर) जांचें।`
                    : `Password reset instructions have been sent to ${email.trim()}. Please check your inbox and spam folder.`}
                </span>
              </div>

              <Link href="/login" className="driver-auth-submit">
                <ArrowLeft size={15} />
                <span>{isHi ? "लॉगिन पेज पर वापस जाएं" : "Back to Sign In"}</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="driver-auth-form">
              <div className="driver-auth-field">
                <label htmlFor="reset-email">
                  {isHi ? "पंजीकृत ईमेल पता" : "Registered Email Address"}
                </label>
                <div className="driver-auth-input-box">
                  <Mail size={16} className="driver-auth-icon" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isHi ? "आपका ईमेल लिखें" : "driver@example.com"}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="driver-auth-submit"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="driver-auth-spin" />
                    <span>{isHi ? "लिंक भेजा जा रहा है..." : "Sending Link..."}</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>
                      {isHi ? "रीसेट लिंक भेजें" : "Send Reset Link"}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="driver-auth-footer">
            <p>
              <Link href="/login" className="driver-auth-switch-link">
                {isHi ? "← लॉगिन पेज पर वापस जाएं" : "← Back to Sign In"}
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
