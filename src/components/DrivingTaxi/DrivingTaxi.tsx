"use client";

import "./DrivingTaxi.css";

interface DrivingTaxiProps {
  speed?: "slow" | "medium";
  reverse?: boolean;
  className?: string;
}

export default function DrivingTaxi({
  speed = "slow",
  reverse = false,
  className = "",
}: DrivingTaxiProps) {
  const animClass = reverse
    ? "taxi-reverse"
    : speed === "medium"
    ? "taxi-medium"
    : "taxi-slow";

  return (
    <div className={`driving-taxi-track ${className}`}>
      <div className={`taxi-mover ${animClass}`}>
        <div className="taxi-bounce">
          <svg
            width="92"
            height="42"
            viewBox="0 0 120 55"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="46" y="4" width="24" height="8" rx="2" fill="#1e293b" />
            <rect x="50" y="6.5" width="4" height="3" rx="0.5" fill="#facc15" />
            <rect x="56" y="6.5" width="4" height="3" rx="0.5" fill="#ffffff" />
            <rect x="62" y="6.5" width="4" height="3" rx="0.5" fill="#facc15" />
            <path
              d="M12 36L20 20C23 14 29 12 38 12H74C83 12 89 15 94 21L104 27C111 28 114 31 114 36V41H8V36Z"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="2"
            />
            <path d="M28 21L35 16H55V24H25L28 21Z" fill="#0f172a" />
            <path d="M59 16H74C79 16 83 18 87 22L89 24H59V16Z" fill="#0f172a" />
            <circle cx="111" cy="34" r="3" fill="#fef08a" />
            <rect x="34" y="29" width="6" height="4" fill="#1e293b" />
            <rect x="40" y="33" width="6" height="4" fill="#1e293b" />
            <rect x="46" y="29" width="6" height="4" fill="#1e293b" />
            <rect x="52" y="33" width="6" height="4" fill="#1e293b" />
            <circle cx="30" cy="42" r="9" fill="#1e293b" />
            <circle cx="30" cy="42" r="4" fill="#e2e8f0" />
            <circle cx="92" cy="42" r="9" fill="#1e293b" />
            <circle cx="92" cy="42" r="4" fill="#e2e8f0" />
          </svg>
        </div>
      </div>
    </div>
  );
}
