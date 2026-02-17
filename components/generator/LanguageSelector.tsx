"use client";

import type { GenerationLanguage } from "@/types";

interface LanguageSelectorProps {
  value: GenerationLanguage;
  onChange: (language: GenerationLanguage) => void;
}

const languages: { id: GenerationLanguage; label: string }[] = [
  { id: "english", label: "English" },
  { id: "hindi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
];

export default function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-300">
        Description Language
      </label>
      <div className="flex rounded-xl border border-white/10 bg-white/5 p-1">
        {languages.map((lang) => (
          <button
            key={lang.id}
            type="button"
            onClick={() => onChange(lang.id)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
              value === lang.id
                ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}
