"use client";

import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import type { SocialMediaLinks } from "@/types";

interface ProfileFormProps {
  initialData?: {
    profileName: string;
    niche: string;
    description: string;
    keywords: string[];
    socialLinks: SocialMediaLinks;
  };
  onSubmit: (data: {
    profileName: string;
    niche: string;
    description: string;
    keywords: string[];
    socialLinks: SocialMediaLinks;
  }) => Promise<void>;
  submitLabel?: string;
}

const NICHE_OPTIONS = [
  "Education", "News", "Tech", "Gaming", "Entertainment",
  "Finance", "Health", "Lifestyle", "Sports", "Government", "Other",
];

export default function ProfileForm({ initialData, onSubmit, submitLabel = "Create Profile" }: ProfileFormProps) {
  const [profileName, setProfileName] = useState(initialData?.profileName || "");
  const [niche, setNiche] = useState(initialData?.niche || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>(initialData?.keywords || []);
  const [socialLinks, setSocialLinks] = useState<SocialMediaLinks>(
    initialData?.socialLinks || {
      youtube: "",
      appLink: "",
      instagram: [],
      facebook: [],
      telegram: [],
    }
  );
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const addKeyword = () => {
    const kw = keywordInput.trim();
    if (kw && !keywords.includes(kw) && keywords.length < 50) {
      setKeywords([...keywords, kw]);
      setKeywordInput("");
    }
  };

  const removeKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const addSocialLink = (field: "instagram" | "facebook" | "telegram") => {
    if (socialLinks[field].length < 5) {
      setSocialLinks({ ...socialLinks, [field]: [...socialLinks[field], ""] });
    }
  };

  const updateSocialLink = (field: "instagram" | "facebook" | "telegram", index: number, value: string) => {
    const updated = [...socialLinks[field]];
    updated[index] = value;
    setSocialLinks({ ...socialLinks, [field]: updated });
  };

  const removeSocialLink = (field: "instagram" | "facebook" | "telegram", index: number) => {
    const updated = socialLinks[field].filter((_, i) => i !== index);
    setSocialLinks({ ...socialLinks, [field]: updated });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const cleanedLinks: SocialMediaLinks = {
        youtube: socialLinks.youtube || "",
        appLink: socialLinks.appLink || "",
        instagram: socialLinks.instagram.filter(Boolean),
        facebook: socialLinks.facebook.filter(Boolean),
        telegram: socialLinks.telegram.filter(Boolean),
      };

      await onSubmit({
        profileName,
        niche,
        description,
        keywords,
        socialLinks: cleanedLinks,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Profile Name */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-300">Profile Name</label>
        <input
          type="text"
          value={profileName}
          onChange={(e) => setProfileName(e.target.value)}
          placeholder="e.g., Tech Reviews Channel"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-violet-500/50"
          required
          maxLength={100}
        />
      </div>

      {/* Niche */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-300">Niche / Category</label>
        <select
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-violet-500/50"
          required
        >
          <option value="" className="bg-gray-900">Select a niche</option>
          {NICHE_OPTIONS.map((n) => (
            <option key={n} value={n} className="bg-gray-900">{n}</option>
          ))}
        </select>
      </div>

      {/* Channel Description */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-300">Channel Description / About</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your channel's content, audience, and focus..."
          className="h-24 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-violet-500/50"
          required
          maxLength={2000}
        />
        <p className="mt-1 text-xs text-gray-500">{description.length}/2000</p>
      </div>

      {/* Keywords */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-300">Keywords</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addKeyword();
              }
            }}
            placeholder="Add a keyword and press Enter"
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition focus:border-violet-500/50"
          />
          <button
            type="button"
            onClick={addKeyword}
            className="rounded-xl bg-white/10 px-3 py-2.5 text-sm text-white transition hover:bg-white/20"
          >
            Add
          </button>
        </div>
        {keywords.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="flex items-center gap-1 rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300"
              >
                {kw}
                <button type="button" onClick={() => removeKeyword(kw)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Social Media Links */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-300">Social Media Links</h3>

        {/* YouTube */}
        <div>
          <label className="mb-1 block text-xs text-gray-400">YouTube Channel URL</label>
          <input
            type="url"
            value={socialLinks.youtube || ""}
            onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
            placeholder="https://youtube.com/@yourchannel"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition focus:border-violet-500/50"
          />
        </div>

        {/* App Link */}
        <div>
          <label className="mb-1 block text-xs text-gray-400">App Link</label>
          <input
            type="url"
            value={socialLinks.appLink || ""}
            onChange={(e) => setSocialLinks({ ...socialLinks, appLink: e.target.value })}
            placeholder="https://play.google.com/store/apps/..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition focus:border-violet-500/50"
          />
        </div>

        {/* Instagram (up to 5) */}
        <DynamicLinkField
          label="Instagram"
          links={socialLinks.instagram}
          placeholder="https://instagram.com/yourpage"
          onAdd={() => addSocialLink("instagram")}
          onUpdate={(i, v) => updateSocialLink("instagram", i, v)}
          onRemove={(i) => removeSocialLink("instagram", i)}
        />

        {/* Facebook (up to 5) */}
        <DynamicLinkField
          label="Facebook Pages"
          links={socialLinks.facebook}
          placeholder="https://facebook.com/yourpage"
          onAdd={() => addSocialLink("facebook")}
          onUpdate={(i, v) => updateSocialLink("facebook", i, v)}
          onRemove={(i) => removeSocialLink("facebook", i)}
        />

        {/* Telegram (up to 5) */}
        <DynamicLinkField
          label="Telegram"
          links={socialLinks.telegram}
          placeholder="https://t.me/yourchannel"
          onAdd={() => addSocialLink("telegram")}
          onUpdate={(i, v) => updateSocialLink("telegram", i, v)}
          onRemove={(i) => removeSocialLink("telegram", i)}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : submitLabel}
      </button>
    </form>
  );
}

function DynamicLinkField({
  label,
  links,
  placeholder,
  onAdd,
  onUpdate,
  onRemove,
}: {
  label: string;
  links: string[];
  placeholder: string;
  onAdd: () => void;
  onUpdate: (index: number, value: string) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-xs text-gray-400">
          {label} ({links.length}/5)
        </label>
        {links.length < 5 && (
          <button
            type="button"
            onClick={onAdd}
            className="flex items-center gap-1 text-xs text-violet-400 hover:underline"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        )}
      </div>
      {links.map((link, i) => (
        <div key={i} className="mb-2 flex gap-2">
          <input
            type="url"
            value={link}
            onChange={(e) => onUpdate(i, e.target.value)}
            placeholder={placeholder}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition focus:border-violet-500/50"
          />
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="rounded-lg bg-red-500/10 px-2.5 text-red-400 transition hover:bg-red-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
