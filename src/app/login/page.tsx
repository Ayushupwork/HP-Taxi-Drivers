"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./Auth.css";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const nextPath = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    if (!isSupabaseConfigured) {
      setErrorMsg(
        isHi
          ? "Supabase कॉन्फ़िगर नहीं है। कृपया एडमिन से संपर्क करें।"
          : "Supabase is not configured yet. Please check environment variables."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg(
        isHi
          ? "कृपया अपना ईमेल और पासवर्ड दर्ज करें।"
          : "Please enter both your email and password."
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setSubmitting(false);
        return;
      }

      router.replace(nextPath);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isHi
          ? "लॉगिन विफल रहा। कृपया पुनः प्रयास करें।"
          : "Sign-in failed. Please try again."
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
            <ShieldCheck size={13} />
            <span>{isHi ? "ड्राइवर पोर्टल लॉगिन" : "Driver Account Login"}</span>
          </span>
          <h1 className="driver-auth-title">
            {isHi ? "अपने ड्राइवर अकाउंट में लॉगिन करें" : "Sign In to Your Account"}
          </h1>
          <p className="driver-auth-subtitle">
            {isHi
              ? "अपनी टैक्सी प्रोफ़ाइल स्थिति देखने, फ़ोटो अपडेट करने या नया वाहन जोड़ने के लिए लॉगिन करें।"
              : "Access your Driver Dashboard to check verification status, update photos, or manage your taxi profile."}
          </p>
        </div>

        {errorMsg && (
          <div className="driver-auth-alert is-error" role="alert">
            <AlertTriangle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="driver-auth-form">
          <div className="driver-auth-field">
            <label htmlFor="login-email">
              {isHi ? "ईमेल पता" : "Email Address"}
            </label>
            <div className="driver-auth-input-box">
              <Mail size={16} className="driver-auth-icon" />
              <input
                id="login-email"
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
            <div className="driver-auth-label-row">
              <label htmlFor="login-password">
                {isHi ? "पासवर्ड" : "Password"}
              </label>
              <Link href="/forgot-password" className="driver-auth-forgot-link">
                {isHi ? "पासवर्ड भूल गए?" : "Forgot password?"}
              </Link>
            </div>
            <div className="driver-auth-input-box">
              <Lock size={16} className="driver-auth-icon" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isHi ? "अपना पासवर्ड दर्ज करें" : "Enter your password"}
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="driver-auth-submit"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="driver-auth-spin" />
                <span>{isHi ? "लॉगिन हो रहा है..." : "Signing In..."}</span>
              </>
            ) : (
              <>
                <LogIn size={16} />
                <span>{isHi ? "लॉगिन करें" : "Sign In"}</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        <div className="driver-auth-footer">
          <p>
            {isHi ? "नए टैक्सी ड्राइवर हैं?" : "Don't have a driver account yet?"}{" "}
            <Link
              href={
                nextPath !== "/dashboard"
                  ? `/signup?next=${encodeURIComponent(nextPath)}`
                  : "/signup"
              }
              className="driver-auth-switch-link"
            >
              {isHi ? "नया अकाउंट बनाएं" : "Create Driver Account"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function DriverLoginPage() {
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
        <LoginFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}
