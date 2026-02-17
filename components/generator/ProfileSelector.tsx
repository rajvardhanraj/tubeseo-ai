"use client";

import { useEffect, useState } from "react";
import { Tv, ChevronDown } from "lucide-react";
import type { ChannelProfile } from "@/types";

interface ProfileSelectorProps {
  value?: string;
  onChange: (profileId: string | undefined) => void;
}

export default function ProfileSelector({ value, onChange }: ProfileSelectorProps) {
  const [profiles, setProfiles] = useState<ChannelProfile[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetch("/api/channel-profiles")
      .then((res) => res.json())
      .then((data) => setProfiles(data.profiles || []))
      .catch(() => {});
  }, []);

  const selected = profiles.find((p) => p._id === value);

  return (
    <div className="relative">
      <label className="mb-1.5 block text-sm font-medium text-gray-300">
        Channel Profile
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white transition hover:border-white/20"
      >
        <span className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-gray-500" />
          {selected ? (
            <span>
              {selected.profileName}{" "}
              <span className="text-gray-500">({selected.niche})</span>
            </span>
          ) : (
            <span className="text-gray-500">No profile (generic)</span>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-20 mt-1 w-full rounded-xl border border-white/10 bg-gray-900 py-1 shadow-xl">
          <button
            type="button"
            onClick={() => {
              onChange(undefined);
              setIsOpen(false);
            }}
            className={`flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition hover:bg-white/5 ${
              !value ? "text-violet-400" : "text-gray-300"
            }`}
          >
            No profile (generic)
          </button>
          {profiles.map((profile) => (
            <button
              key={profile._id}
              type="button"
              onClick={() => {
                onChange(profile._id);
                setIsOpen(false);
              }}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-white/5 ${
                value === profile._id ? "text-violet-400" : "text-gray-300"
              }`}
            >
              <span>{profile.profileName}</span>
              <span className="text-xs text-gray-500">{profile.niche}</span>
            </button>
          ))}
          {profiles.length === 0 && (
            <p className="px-4 py-2 text-xs text-gray-500">
              No profiles yet.{" "}
              <a href="/channel-profiles" className="text-violet-400 hover:underline">
                Create one
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
