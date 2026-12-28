"use client";

import { PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import InstallAppButton from "@/components/InstallAppButton/InstallAppButton";
import "./TopBar.css";

export default function TopBar() {
  const { t } = useLanguage();

  return (
    <div className="top-announcement-bar">
      <div className="top-announcement-inner">
        <div className="top-announcement-inquiry">
          <PhoneCall size={14} className="top-announcement-icon" />
          <p className="top-announcement-text">
            <span>{t.topBar.prefix} </span>
            <a href={t.topBar.phoneHref} className="top-announcement-phone">
              {t.topBar.phone}
            </a>
          </p>
        </div>
        <InstallAppButton variant="topbar" />
      </div>
    </div>
  );
}
