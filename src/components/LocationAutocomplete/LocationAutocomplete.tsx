"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { MapPin } from "lucide-react";
import {
  BASE_HIMACHAL_LOCATIONS,
  HIMACHAL_DISTRICTS,
} from "@/data/drivers";
import { POPULAR_CAB_LOCATIONS } from "@/lib/supabase";
import "./LocationAutocomplete.css";

const EXTRA_COMMON_TOWNS = [
  "Dharampur",
  "Nearchowk",
  "Ner Chowk",
  "Simbal Kothi",
  "Jahu",
  "Awah Devi",
  "Sundernagar",
  "Joginder Nagar",
  "Baijnath",
  "Palampur",
  "McLeodganj",
  "Bhuntar",
  "Kasol",
  "Kufri",
  "Narkanda",
  "Rampur Bushahr",
  "Rohru",
  "Baddi",
  "Nalagarh",
  "Parwanoo",
  "Kasauli",
  "Dalhousie",
  "Khajjiar",
  "Paonta Sahib",
  "Nahan",
  "Keylong",
  "Kaza",
  "Reckong Peo",
  "Kalpa",
  "Chintpurni",
  "Jawalamukhi",
  "Naina Devi",
  "Chandigarh Airport",
  "Mohali",
  "Zirakpur",
  "Kalka",
  "Kiratpur Sahib",
  "Pathankot",
  "Amritsar",
  "Ambala",
  "Delhi Airport (IGI)",
  "Haridwar",
  "Dehradun",
];

export interface LocationAutocompleteProps {
  id: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  required?: boolean;
  dynamicLocations?: string[];
  ariaLabel?: string;
}

export default function LocationAutocomplete({
  id,
  value,
  onChange,
  placeholder,
  required = false,
  dynamicLocations = [],
  ariaLabel,
}: LocationAutocompleteProps) {
  // Strictly closed on mount and on plain focus; opens ONLY while actively typing non-empty text
  const [isTypingOpen, setIsTypingOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Merge dynamic locations from daily_cabs with curated Himachal towns & districts (deduplicated case-insensitively)
  const allSuggestions = useMemo(() => {
    const seen = new Map<string, string>();

    const register = (raw?: string | null) => {
      const cleaned = (raw || "").trim().replace(/\s+/g, " ");
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, cleaned);
      }
    };

    dynamicLocations.forEach(register);
    POPULAR_CAB_LOCATIONS.forEach(register);
    BASE_HIMACHAL_LOCATIONS.forEach((loc) => {
      register(loc.town.en);
      register(loc.query);
    });
    HIMACHAL_DISTRICTS.forEach((dist) => {
      register(dist.value);
    });
    EXTRA_COMMON_TOWNS.forEach(register);

    return Array.from(seen.values());
  }, [dynamicLocations]);

  // Filter suggestions ONLY when actively typing and value is non-empty
  const matchingSuggestions = useMemo(() => {
    const trimmed = value.trim();
    if (!isTypingOpen || trimmed.length === 0) {
      return [];
    }

    const q = trimmed.toLowerCase();
    const startsWithMatches: string[] = [];
    const containsMatches: string[] = [];

    for (const item of allSuggestions) {
      const lower = item.toLowerCase();
      if (lower.startsWith(q)) {
        startsWithMatches.push(item);
      } else if (lower.includes(q)) {
        containsMatches.push(item);
      }
    }

    return [...startsWithMatches, ...containsMatches].slice(0, 8);
  }, [allSuggestions, isTypingOpen, value]);

  // Close popup when clicking outside
  useEffect(() => {
    if (!isTypingOpen) return;
    const handleOutsideMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsTypingOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () =>
      document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [isTypingOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    onChange(nextVal);
    setHighlightedIndex(-1);
    setIsTypingOpen(nextVal.trim().length > 0);
  };

  const handleSelectSuggestion = (selected: string) => {
    onChange(selected);
    setIsTypingOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isTypingOpen || matchingSuggestions.length === 0) {
      if (e.key === "Escape") {
        setIsTypingOpen(false);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < matchingSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : matchingSuggestions.length - 1
      );
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      const chosen = matchingSuggestions[highlightedIndex];
      if (chosen) {
        handleSelectSuggestion(chosen);
      }
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setIsTypingOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const showMenu = isTypingOpen && matchingSuggestions.length > 0;

  return (
    <div ref={containerRef} className="loc-auto-wrap">
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        required={required}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setIsTypingOpen(false);
          setHighlightedIndex(-1);
        }}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={showMenu}
        aria-controls={showMenu ? `${id}-listbox` : undefined}
      />

      {showMenu && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="loc-auto-menu"
        >
          {matchingSuggestions.map((item, idx) => {
            const isHighlighted = idx === highlightedIndex;
            return (
              <li key={item} role="option" aria-selected={isHighlighted}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    // Prevent input blur before selection fires
                    e.preventDefault();
                    handleSelectSuggestion(item);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`loc-auto-option ${
                    isHighlighted ? "is-active" : ""
                  }`}
                >
                  <MapPin size={13} className="loc-auto-pin" />
                  <span>{item}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
