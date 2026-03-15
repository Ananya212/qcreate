import { useState, useEffect } from "react";
import "./InputBar.css";

const AD_TYPES = ["Photo Ad", "Carousel Ad", "Story Ad"];

const DROPDOWNS = [
  { key: "action", label: "Create", options: [{ value: "create", label: "Create" }] },
  { key: "category", label: "Social Media Post", options: [{ value: "social", label: "Social Media Post" }] },
  { key: "platform", label: "Instagram", options: [{ value: "instagram", label: "Instagram" }] },
  {
    key: "ads",
    label: "Ads",
    options: AD_TYPES.map((t) => ({ value: t, label: t })),
  },
];

export default function InputBar({ adType, onAdTypeChange }) {
  const [openKey, setOpenKey] = useState(null);
  const [selected, setSelected] = useState({
    action: "create",
    category: "social",
    platform: "instagram",
    ads: adType || "",
  });

  useEffect(() => {
    setSelected((prev) => ({ ...prev, ads: adType || "" }));
  }, [adType]);

  const handleSelect = (key, value) => {
    const next = { ...selected, [key]: value };
    setSelected(next);
    setOpenKey(null);
    if (key === "ads") onAdTypeChange(value || null);
  };

  return (
    <div className="input-bar">
      <span className="input-bar-label">What do you want to create?</span>
      <div className="dropdown-row">
        {DROPDOWNS.map((dd) => (
          <div key={dd.key} className="dropdown-wrap">
            <button
              type="button"
              className="dropdown-trigger"
              onClick={() => setOpenKey(openKey === dd.key ? null : dd.key)}
              aria-expanded={openKey === dd.key}
            >
              <span>
                {dd.key === "ads"
                  ? selected.ads || dd.label
                  : dd.options[0].label}
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </button>
            {openKey === dd.key && (
              <div className="dropdown-menu" role="listbox">
                {dd.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={selected[dd.key] === opt.value}
                    className="dropdown-option"
                    onClick={() => handleSelect(dd.key, opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
