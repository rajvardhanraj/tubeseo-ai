"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

interface TitleInputProps {
  onGenerate: (title: string) => void;
  isLoading: boolean;
  creditsRemaining: number;
}

export default function TitleInput({
  onGenerate,
  isLoading,
  creditsRemaining,
}: TitleInputProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length >= 5 && !isLoading && creditsRemaining > 0) {
      onGenerate(title.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
        <label className="mb-2 block text-sm font-medium text-gray-300">
          Paste your YouTube video title
        </label>
        <div className="relative">
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder=' "Paste Your Youtube Title Here | To Load The Magic"'
            className="h-28 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20"
            maxLength={200}
          />
          <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
            <span>{title.length}/200 characters</span>
            <span>
              {creditsRemaining} credit{creditsRemaining !== 1 ? "s" : ""} remaining
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || title.trim().length < 5 || creditsRemaining <= 0}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating SEO magic...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate SEO Content (1 Credit)
            </>
          )}
        </button>

        {creditsRemaining <= 0 && (
          <p className="mt-2 text-center text-sm text-red-400">
            No credits remaining.{" "}
            <a href="/pricing" className="underline hover:text-red-300">
              Upgrade your plan
            </a>
          </p>
        )}
      </div>
    </form>
  );
}
