"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Tv,
  Plus,
  Loader2,
  Trash2,
  Edit3,
  ArrowLeft,
  Upload,
  Globe,
  Tag,
  Link as LinkIcon,
} from "lucide-react";
import type { ChannelProfile, SocialMediaLinks } from "@/types";
import ProfileForm from "@/components/channel-profiles/ProfileForm";
import CSVUpload from "@/components/channel-profiles/CSVUpload";

type View = "list" | "create" | "edit" | "csv";

export default function ChannelProfilesPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [profiles, setProfiles] = useState<ChannelProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<View>("list");
  const [editingProfile, setEditingProfile] = useState<ChannelProfile | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    if (authStatus === "authenticated") {
      fetchProfiles();
    }
  }, [authStatus, router]);

  const fetchProfiles = async () => {
    try {
      const res = await fetch("/api/channel-profiles");
      const data = await res.json();
      setProfiles(data.profiles || []);
    } catch {
      // silent fail
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (data: {
    profileName: string;
    niche: string;
    description: string;
    keywords: string[];
    socialLinks: SocialMediaLinks;
  }) => {
    const res = await fetch("/api/channel-profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to create profile");

    await fetchProfiles();
    setView("list");
  };

  const handleEdit = async (data: {
    profileName: string;
    niche: string;
    description: string;
    keywords: string[];
    socialLinks: SocialMediaLinks;
  }) => {
    if (!editingProfile) return;

    const res = await fetch(`/api/channel-profiles/${editingProfile._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to update profile");

    await fetchProfiles();
    setView("list");
    setEditingProfile(null);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/channel-profiles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProfiles(profiles.filter((p) => p._id !== id));
      }
    } catch {
      // silent fail
    } finally {
      setDeletingId(null);
    }
  };

  const countLinks = (links: SocialMediaLinks): number => {
    let count = 0;
    if (links.youtube) count++;
    if (links.appLink) count++;
    count += links.instagram.filter(Boolean).length;
    count += links.facebook.filter(Boolean).length;
    count += links.telegram.filter(Boolean).length;
    return count;
  };

  if (authStatus === "loading" || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {/* Header */}
      {view === "list" ? (
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Channel Profiles</h1>
            <p className="mt-1 text-gray-400">
              Manage your YouTube channel profiles for personalized SEO content
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView("csv")}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              <Upload className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={() => setView("create")}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              New Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-8">
          <button
            onClick={() => {
              setView("list");
              setEditingProfile(null);
            }}
            className="mb-4 flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to profiles
          </button>
          <h1 className="text-2xl font-bold">
            {view === "create"
              ? "Create Channel Profile"
              : view === "csv"
              ? "Upload CSV"
              : "Edit Profile"}
          </h1>
          <p className="mt-1 text-gray-400">
            {view === "csv"
              ? "Upload a CSV file to create a channel profile"
              : "Fill in your channel details and social media links"}
          </p>
        </div>
      )}

      {/* Content */}
      {view === "list" && (
        <>
          {profiles.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
              <Tv className="mx-auto mb-4 h-12 w-12 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-300">No channel profiles yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Create a profile to personalize your SEO content with your real social links and channel info.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => setView("csv")}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm text-white transition hover:bg-white/20"
                >
                  <Upload className="h-4 w-4" />
                  Upload CSV
                </button>
                <button
                  onClick={() => setView("create")}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                >
                  <Plus className="h-4 w-4" />
                  Create Manually
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {profiles.map((profile) => (
                <div
                  key={profile._id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white">
                        {profile.profileName}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5" />
                          {profile.niche}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5" />
                          {profile.keywords.length} keywords
                        </span>
                        <span className="flex items-center gap-1.5">
                          <LinkIcon className="h-3.5 w-3.5" />
                          {countLinks(profile.socialLinks)} links
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingProfile(profile);
                          setView("edit");
                        }}
                        className="rounded-lg bg-white/5 p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(profile._id)}
                        disabled={deletingId === profile._id}
                        className="rounded-lg bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        {deletingId === profile._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <p className="text-center text-xs text-gray-500">
                {profiles.length}/10 profiles
              </p>
            </div>
          )}
        </>
      )}

      {view === "create" && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <ProfileForm onSubmit={handleCreate} />
        </div>
      )}

      {view === "edit" && editingProfile && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <ProfileForm
            initialData={editingProfile}
            onSubmit={handleEdit}
            submitLabel="Update Profile"
          />
        </div>
      )}

      {view === "csv" && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <CSVUpload
            onSuccess={() => {
              fetchProfiles();
              setView("list");
            }}
          />
        </div>
      )}
    </div>
  );
}
