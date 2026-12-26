"use client";

import { useState, useEffect } from "react";
import {
  AlertTriangle,
  Calendar,
  Car,
  CheckCircle2,
  Loader2,
  MapPin,
  PhoneCall,
  Send,
  User,
  Users,
  X,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  getLocalTodayIso,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./RequestCabModal.css";

export interface RequestCabModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
}

const SEAT_OPTIONS_EN = [
  "1–2 Seats",
  "3–4 Seats (Sedan)",
  "5–7 Seats (SUV / Innova)",
  "8+ Seats / Group",
];

const SEAT_OPTIONS_HI = [
  "1–2 सीट",
  "3–4 सीट (छोटी गाड़ी / सेडान)",
  "5–7 सीट (इनोवा / अर्टिगा)",
  "8+ सीट / बड़ी गाड़ी",
];

function sanitizeTenDigitPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

export default function RequestCabModal({
  isOpen,
  onClose,
  initialFrom = "",
  initialTo = "",
  initialDate = "",
}: RequestCabModalProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";
  const todayIso = getLocalTodayIso();

  const [passengerName, setPassengerName] = useState("");
  const [pickup, setPickup] = useState(initialFrom);
  const [drop, setDrop] = useState(initialTo);
  const [travelDate, setTravelDate] = useState(initialDate || todayIso);
  const [seatsNeeded, setSeatsNeeded] = useState("3–4 Seats (Sedan)");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialFrom) setPickup(initialFrom);
    if (initialTo) setDrop(initialTo);
    if (initialDate) setTravelDate(initialDate);
    setErrorMsg(null);
  }, [isOpen, initialFrom, initialTo, initialDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    setSubmittedSuccess(false);
    setErrorMsg(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    const cleanPickup = pickup.trim();
    const cleanDrop = drop.trim();
    const cleanPhone = sanitizeTenDigitPhone(phone);
    const cleanName = passengerName.trim();
    const cleanDate = travelDate.trim() || todayIso;
    const cleanNotes = notes.trim();

    if (!cleanPickup || !cleanDrop) {
      setErrorMsg(
        isHi
          ? "कृपया पिकअप (कहाँ से) और ड्रॉप (कहाँ तक) दोनों स्थान लिखें।"
          : "Please enter both Pickup and Drop locations."
      );
      return;
    }

    if (cleanPhone.length !== 10) {
      setErrorMsg(
        isHi
          ? "कृपया सही 10 अंकों का मोबाइल / WhatsApp नंबर दर्ज करें।"
          : "Please enter a valid 10-digit mobile / WhatsApp number."
      );
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMsg(
        isHi
          ? "अभी सर्वर कनेक्ट नहीं हो सका। कृपया सीधे ड्राइवर को कॉल करें।"
          : "Unable to submit right now. Please call a listed driver directly."
      );
      return;
    }

    setSubmitting(true);

    const nameParts = cleanName ? cleanName.split(/\s+/).filter(Boolean) : [];
    const firstName = nameParts[0] || "Passenger";
    const lastName =
      nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Cab Lead";

    const formattedMessage = `[CAB REQUEST] From: ${cleanPickup} → To: ${cleanDrop} | Date: ${cleanDate} | Seats: ${seatsNeeded} | Phone: +91-${cleanPhone}${
      cleanNotes ? ` | Notes: ${cleanNotes}` : ""
    }`;

    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          first_name: firstName,
          last_name: lastName,
          phone: cleanPhone,
          whatsapp: cleanPhone,
          email: null,
          message: formattedMessage,
        },
      ]);

      if (error) {
        setErrorMsg(
          isHi
            ? `रिक्वेस्ट सेव नहीं हो सकी (${error.message})। कृपया दोबारा प्रयास करें।`
            : `Could not submit request (${error.message}). Please try again.`
        );
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      setSubmittedSuccess(true);
      setPassengerName("");
      setNotes("");
    } catch {
      setErrorMsg(
        isHi
          ? "नेटवर्क त्रुटि हुई। कृपया दोबारा प्रयास करें।"
          : "Network error while submitting. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="rcm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rcm-modal-title"
      onClick={handleResetAndClose}
    >
      <div className="rcm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rcm-header">
          <div>
            <span className="rcm-badge">
              <Car size={13} />
              <span>
                {isHi
                  ? "सीधा ड्राइवर कॉलबैक • 0% कमीशन"
                  : "Direct Driver Callback • 0% Commission"}
              </span>
            </span>
            <h2 id="rcm-modal-title">
              {isHi
                ? "टैक्सी चाहिए? अपनी यात्रा की जानकारी भेजें"
                : "Need a Cab? Request a Driver Callback"}
            </h2>
            <p>
              {isHi
                ? "अपना रूट और नंबर भरें — उस रूट पर उपलब्ध सत्यापित पीली प्लेट ड्राइवर सीधे आपसे संपर्क करेंगे।"
                : "Share your route & phone number — verified Himachal yellow-plate drivers available on your route will call or WhatsApp you directly."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="rcm-close-btn"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        {submittedSuccess ? (
          <div className="rcm-success-box">
            <div className="rcm-success-icon">
              <CheckCircle2 size={30} />
            </div>
            <h3>
              {isHi
                ? "आपकी टैक्सी रिक्वेस्ट मिल गई है!"
                : "Your Cab Request Has Been Received!"}
            </h3>
            <p>
              {isHi
                ? `हमारी टीम आपके रूट (${pickup} → ${drop}) को सत्यापित लोकल ड्राइवरों के साथ साझा करेगी ताकि वे सीधे आपके नंबर (+91-${phone}) पर संपर्क कर सकें।`
                : `We will share your route (${pickup} → ${drop}) with verified Himachal drivers so an available driver can call or WhatsApp you at +91-${phone}.`}
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="rcm-submit-btn"
            >
              <span>{isHi ? "ठीक है, बंद करें" : "Done"}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rcm-form">
            {errorMsg && (
              <div className="rcm-error-banner" role="alert">
                <AlertTriangle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="rcm-grid-2">
              <div className="rcm-field">
                <label htmlFor="rcm-pickup">
                  <MapPin size={13} />
                  <span>
                    {isHi ? "कहाँ से (पिकअप) *" : "Pickup Location *"}
                  </span>
                </label>
                <input
                  id="rcm-pickup"
                  type="text"
                  required
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder={
                    isHi
                      ? "जैसे: सरकाघाट, मंडी, शिमला..."
                      : "e.g., Sarkaghat, Shimla, Amb Station..."
                  }
                />
              </div>

              <div className="rcm-field">
                <label htmlFor="rcm-drop">
                  <MapPin size={13} />
                  <span>{isHi ? "कहाँ तक (ड्रॉप) *" : "Drop Location *"}</span>
                </label>
                <input
                  id="rcm-drop"
                  type="text"
                  required
                  value={drop}
                  onChange={(e) => setDrop(e.target.value)}
                  placeholder={
                    isHi
                      ? "जैसे: PGI चंडीगढ़, दिल्ली एयरपोर्ट..."
                      : "e.g., PGI Chandigarh, Delhi Airport..."
                  }
                />
              </div>

              <div className="rcm-field">
                <label htmlFor="rcm-date">
                  <Calendar size={13} />
                  <span>{isHi ? "यात्रा की तारीख *" : "Travel Date *"}</span>
                </label>
                <input
                  id="rcm-date"
                  type="date"
                  required
                  min={todayIso}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                />
              </div>

              <div className="rcm-field">
                <label htmlFor="rcm-seats">
                  <Users size={13} />
                  <span>{isHi ? "कितनी सीट चाहिए *" : "Seats Needed *"}</span>
                </label>
                <select
                  id="rcm-seats"
                  value={seatsNeeded}
                  onChange={(e) => setSeatsNeeded(e.target.value)}
                >
                  {SEAT_OPTIONS_EN.map((val, idx) => (
                    <option key={val} value={val}>
                      {isHi ? SEAT_OPTIONS_HI[idx] : val}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rcm-field">
                <label htmlFor="rcm-name">
                  <User size={13} />
                  <span>{isHi ? "आपका नाम" : "Your Name"}</span>
                </label>
                <input
                  id="rcm-name"
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder={
                    isHi ? "जैसे: रोहित शर्मा" : "e.g., Rohit Sharma"
                  }
                />
              </div>

              <div className="rcm-field">
                <label htmlFor="rcm-phone">
                  <PhoneCall size={13} />
                  <span>
                    {isHi
                      ? "मोबाइल / WhatsApp नंबर *"
                      : "Phone / WhatsApp (+91) *"}
                  </span>
                </label>
                <input
                  id="rcm-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={phone}
                  onChange={(e) =>
                    setPhone(sanitizeTenDigitPhone(e.target.value))
                  }
                  placeholder={
                    isHi ? "10 अंकों का नंबर" : "10-digit mobile number"
                  }
                />
              </div>
            </div>

            <div className="rcm-field">
              <label htmlFor="rcm-notes">
                <span>
                  {isHi
                    ? "अतिरिक्त जानकारी (वैकल्पिक)"
                    : "Trip Notes (Optional)"}
                </span>
              </label>
              <input
                id="rcm-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isHi
                    ? "जैसे: सुबह 5 बजे पिकअप, अस्पताल यात्रा, लगेज..."
                    : "e.g., Early 5 AM pickup, hospital visit, extra luggage..."
                }
              />
            </div>

            <div className="rcm-footer">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rcm-cancel-btn"
              >
                {isHi ? "रद्द करें" : "Cancel"}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rcm-submit-btn"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="rcm-spin" />
                    <span>{isHi ? "भेजा जा रहा है..." : "Submitting..."}</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>
                      {isHi ? "कॉलबैक रिक्वेस्ट भेजें" : "Request Driver Callback"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
