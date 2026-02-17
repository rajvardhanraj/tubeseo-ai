"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import TitleInput from "@/components/generator/TitleInput";
import SEOResults from "@/components/generator/SEOResults";
import ProfileSelector from "@/components/generator/ProfileSelector";
import LanguageSelector from "@/components/generator/LanguageSelector";
import { Zap, CreditCard, BarChart3 } from "lucide-react";
import type { SEOResult, UserCredits, GenerationLanguage } from "@/types";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SEOResult | null>(null);
  const [inputTitle, setInputTitle] = useState("");
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [error, setError] = useState("");
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>();
  const [selectedLanguage, setSelectedLanguage] = useState<GenerationLanguage>("english");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchCredits();
    }
  }, [session]);

  const fetchCredits = async () => {
    try {
      const res = await fetch("/api/credits");
      if (res.ok) {
        const data = await res.json();
        setCredits(data);
      }
    } catch {
      // silently fail
    }
  };

  const handleGenerate = async (title: string) => {
    setIsLoading(true);
    setError("");
    setResult(null);
    setInputTitle(title);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          language: selectedLanguage,
          channelProfileId: selectedProfileId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to generate. Please try again.");
        return;
      }

      setResult(data.result);
      // Refresh credits
      fetchCredits();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Generate SEO Content
        </h1>
        <p className="mt-1 text-gray-400">
          Paste your video title below and let AI optimize everything.
        </p>
      </div>

      {/* Stats Cards */}
      {credits && (
        <div className="mb-8 grid grid-cols-3 gap-3">
          <StatsCard
            icon={<Zap className="h-4 w-4 text-violet-400" />}
            label="Credits Left"
            value={credits.remaining.toString()}
          />
          <StatsCard
            icon={<CreditCard className="h-4 w-4 text-fuchsia-400" />}
            label="Plan"
            value={credits.planName}
          />
          <StatsCard
            icon={<BarChart3 className="h-4 w-4 text-green-400" />}
            label="Used"
            value={credits.used.toString()}
          />
        </div>
      )}

      {/* Profile & Language Selectors */}
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <ProfileSelector
          value={selectedProfileId}
          onChange={setSelectedProfileId}
        />
        <LanguageSelector
          value={selectedLanguage}
          onChange={setSelectedLanguage}
        />
      </div>

      {/* Title Input */}
      <TitleInput
        onGenerate={handleGenerate}
        isLoading={isLoading}
        creditsRemaining={credits?.remaining ?? 0}
      />

      {/* Loading State */}
      {isLoading && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
          <p className="text-lg font-medium text-white">Running AI Pipeline...</p>
          <div className="mx-auto mt-4 max-w-md">
            <PipelineProgress />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-red-400">
          {error}
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold">
            Results for: <span className="text-violet-400">&quot;{inputTitle}&quot;</span>
          </h2>
          <SEOResults result={result} inputTitle={inputTitle} />
        </div>
      )}
    </div>
  );
}

function StatsCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}

function PipelineProgress() {
  const [step, setStep] = useState(0);
  const steps = [
    "Fetching YouTube trends...",
    "Analyzing Google Trends...",
    "Detecting niche & intent...",
    "Expanding keywords...",
    "Writing SEO description...",
    "Generating ranked tags...",
    "Creating hashtags...",
    "Crafting alternative titles...",
    "Calculating SEO score...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => (s < steps.length - 1 ? s + 1 : s));
    }, 2500);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="space-y-2">
      {steps.map((s, i) => (
        <div
          key={i}
          className={`flex items-center gap-2 text-sm transition-opacity ${
            i <= step ? "opacity-100" : "opacity-30"
          }`}
        >
          <div
            className={`h-2 w-2 rounded-full ${
              i < step
                ? "bg-green-400"
                : i === step
                ? "animate-pulse bg-violet-400"
                : "bg-gray-600"
            }`}
          />
          <span className={i <= step ? "text-gray-300" : "text-gray-600"}>
            {s}
          </span>
        </div>
      ))}
    </div>
  );
}
