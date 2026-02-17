"use client";

import { useState } from "react";
import {
  FileText,
  Tag,
  Hash,
  Target,
  Type,
  BarChart3,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { SEOResult } from "@/types";

interface SEOResultsProps {
  result: SEOResult;
  inputTitle: string;
}

export default function SEOResults({ result, inputTitle }: SEOResultsProps) {
  return (
    <div className="space-y-4">
      {/* SEO Score Card */}
      <ScoreCard score={result.seoScore} breakdown={result.scoreBreakdown} />

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetaBadge label="Category" value={result.metadata.category} />
        <MetaBadge label="Intent" value={result.metadata.searchIntent} />
        <MetaBadge label="Angle" value={result.metadata.emotionalAngle} />
        <MetaBadge label="Length" value={`${result.metadata.characterCount} chars`} />
      </div>

      {/* Description */}
      <ResultSection
        icon={<FileText className="h-4 w-4" />}
        title="SEO Description"
        copyText={result.description}
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-gray-300">
          {result.description}
        </pre>
      </ResultSection>

      {/* Primary Keyword */}
      <ResultSection
        icon={<Target className="h-4 w-4" />}
        title="Primary Keyword"
        copyText={result.primaryKeyword}
      >
        <span className="inline-block rounded-full bg-violet-500/20 px-4 py-1.5 text-sm font-medium text-violet-300">
          {result.primaryKeyword}
        </span>
      </ResultSection>

      {/* Secondary Keywords */}
      <ResultSection
        icon={<Target className="h-4 w-4" />}
        title="Secondary Keywords"
        copyText={result.secondaryKeywords.join(", ")}
      >
        <div className="flex flex-wrap gap-2">
          {result.secondaryKeywords.map((kw, i) => (
            <span
              key={i}
              className="rounded-full bg-white/5 px-3 py-1 text-sm text-gray-300"
            >
              {kw}
            </span>
          ))}
        </div>
      </ResultSection>

      {/* Ranked Tags */}
      <ResultSection
        icon={<Tag className="h-4 w-4" />}
        title="Ranked Tags"
        subtitle="Ordered by search potential"
        copyText={result.rankedTags.join(", ")}
      >
        <div className="space-y-1.5">
          {result.rankedTags.map((tag, i) => (
            <div
              key={i}
              className="flex items-center gap-3 text-sm"
            >
              <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                i < 5
                  ? "bg-violet-500/20 text-violet-300"
                  : i < 15
                  ? "bg-white/10 text-gray-300"
                  : "bg-white/5 text-gray-500"
              }`}>
                {i + 1}
              </span>
              <span className="text-gray-300">{tag}</span>
            </div>
          ))}
        </div>
      </ResultSection>

      {/* Hashtags */}
      <ResultSection
        icon={<Hash className="h-4 w-4" />}
        title="Hashtags"
        subtitle="First 3 appear above your video title"
        copyText={result.hashtags.join(" ")}
      >
        <div className="flex flex-wrap gap-2">
          {result.hashtags.map((ht, i) => (
            <span
              key={i}
              className={`rounded-full px-3 py-1 text-sm ${
                i < 3
                  ? "bg-fuchsia-500/20 font-medium text-fuchsia-300"
                  : "bg-white/5 text-gray-400"
              }`}
            >
              {ht}
            </span>
          ))}
        </div>
      </ResultSection>

      {/* Alternative Titles */}
      <ResultSection
        icon={<Type className="h-4 w-4" />}
        title="Alternative SEO Titles"
        copyText={result.alternativeTitles.join("\n")}
      >
        <div className="space-y-2">
          {result.alternativeTitles.map((t, i) => {
            const styles = [
              "Keyword-First",
              "Curiosity Gap",
              "Emotional Hook",
              "News Style",
              "Question Based",
            ];
            return (
              <div key={i} className="flex items-start gap-3 rounded-lg bg-white/5 p-3">
                <span className="flex-shrink-0 rounded bg-violet-500/20 px-2 py-0.5 text-xs text-violet-300">
                  {styles[i] || `Style ${i + 1}`}
                </span>
                <span className="text-sm text-gray-200">{t}</span>
              </div>
            );
          })}
        </div>
      </ResultSection>
    </div>
  );
}

// ── Score Card ────────────────────────────────────────────────────────────────
function ScoreCard({
  score,
  breakdown,
}: {
  score: number;
  breakdown: SEOResult["scoreBreakdown"];
}) {
  const [expanded, setExpanded] = useState(false);
  const color =
    score >= 80 ? "text-green-400" : score >= 60 ? "text-yellow-400" : "text-red-400";
  const bg =
    score >= 80
      ? "from-green-500/20"
      : score >= 60
      ? "from-yellow-500/20"
      : "from-red-500/20";

  return (
    <div className={`rounded-2xl border border-white/10 bg-gradient-to-br ${bg} to-transparent p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">SEO Score</p>
          <p className={`text-5xl font-bold ${color}`}>{score}<span className="text-2xl text-gray-500">/100</span></p>
        </div>
        <div className="flex h-20 w-20 items-center justify-center">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" className="text-white/5" strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="currentColor"
              className={color}
              strokeWidth="8"
              strokeDasharray={`${(score / 100) * 339.3} 339.3`}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-3 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-300"
      >
        {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        {expanded ? "Hide" : "Show"} breakdown
      </button>
      {expanded && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <BreakdownItem label="Keyword Placement" value={breakdown.keywordPlacement} max={25} />
          <BreakdownItem label="Keyword Density" value={breakdown.keywordDensity} max={20} />
          <BreakdownItem label="Readability" value={breakdown.readability} max={20} />
          <BreakdownItem label="Structure" value={breakdown.structureQuality} max={20} />
          <BreakdownItem label="Tag Relevance" value={breakdown.tagRelevance} max={15} />
        </div>
      )}
    </div>
  );
}

function BreakdownItem({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = (value / max) * 100;
  return (
    <div className="rounded-lg bg-white/5 p-2">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-200">{value}/{max}</p>
      <div className="mt-1 h-1 rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ── Result Section ────────────────────────────────────────────────────────────
function ResultSection({
  icon,
  title,
  subtitle,
  copyText,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  copyText: string;
  children: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-violet-400">{icon}</span>
          <h3 className="font-semibold text-white">{title}</h3>
          {subtitle && <span className="text-xs text-gray-500">({subtitle})</span>}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-green-400" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> Copy
            </>
          )}
        </button>
      </div>
      {children}
    </div>
  );
}

// ── Meta Badge ────────────────────────────────────────────────────────────────
function MetaBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-center">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-200">{value}</p>
    </div>
  );
}
