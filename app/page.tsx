import Link from "next/link";
import {
  Zap,
  FileText,
  Tag,
  Hash,
  Type,
  BarChart3,
  ArrowRight,
  Sparkles,
  Target,
  TrendingUp,
  Shield,
  Clock,
} from "lucide-react";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Gradient orbs */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
        <div className="h-[600px] w-[600px] rounded-full bg-violet-500/10 blur-[120px]" />
      </div>
      <div className="pointer-events-none absolute right-0 top-1/4">
        <div className="h-[400px] w-[400px] rounded-full bg-fuchsia-500/10 blur-[100px]" />
      </div>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 sm:pt-32">
        <div className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered YouTube SEO
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Rank Higher on{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              YouTube
            </span>{" "}
            with AI
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400 sm:text-xl">
            Paste your video title. Get SEO-optimized descriptions, ranked tags,
            hashtags, and alternative titles in seconds. Powered by a multi-step
            AI pipeline.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/auth/signup"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:opacity-90"
            >
              Start Free — 3 Credits
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/pricing"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-8 py-4 text-lg font-medium text-gray-300 transition hover:bg-white/10"
            >
              View Pricing
            </Link>
          </div>

          {/* Demo preview */}
          <div className="mx-auto mt-16 max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm sm:p-6">
            <div className="rounded-xl bg-gray-900 p-4">
              <p className="text-left text-sm text-gray-500">Input Title:</p>
              <p className="text-left text-base text-white">
                &quot;Breaking News | BPSC TRE 4.0 Official Vacancy Out | Bihar Teacher 4966 Posts&quot;
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <DemoOutput icon={<FileText className="h-4 w-4" />} label="SEO Description" />
                <DemoOutput icon={<Tag className="h-4 w-4" />} label="30 Ranked Tags" />
                <DemoOutput icon={<Hash className="h-4 w-4" />} label="15 Hashtags" />
                <DemoOutput icon={<Target className="h-4 w-4" />} label="Keywords" />
                <DemoOutput icon={<Type className="h-4 w-4" />} label="5 Alt Titles" />
                <DemoOutput icon={<BarChart3 className="h-4 w-4" />} label="SEO Score" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="mb-4 text-center text-3xl font-bold sm:text-4xl">
          6-Step AI Pipeline
        </h2>
        <p className="mb-12 text-center text-gray-400">
          Not a single prompt. A multi-step workflow that beats generic ChatGPT tools.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <PipelineStep step={1} title="Niche Detection" desc="AI detects category, search intent, primary keywords, and emotional angle from your title." />
          <PipelineStep step={2} title="Keyword Expansion" desc="Generates long-tail, question-based, and high-CTR keyword variations for maximum coverage." />
          <PipelineStep step={3} title="Description Writer" desc="Writes a rank-focused description with proper keyword placement, CTA, and timestamps." />
          <PipelineStep step={4} title="Tag Ranker" desc="30 tags ordered by search potential. Top 5 are exact-match high-volume queries." />
          <PipelineStep step={5} title="Hashtag Generator" desc="15 optimized hashtags. First 3 appear above your title. Mix of broad + niche." />
          <PipelineStep step={6} title="Title Alternatives" desc="5 high-CTR titles with different styles: keyword-first, curiosity, emotional, news, question." />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="mb-12 text-center text-3xl font-bold sm:text-4xl">
          Why TubeSEO AI?
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Feature icon={<TrendingUp />} title="Rank Focused" desc="Every output is engineered to boost your YouTube search ranking." />
          <Feature icon={<Zap />} title="Instant Results" desc="Full SEO package generated in under 30 seconds." />
          <Feature icon={<Shield />} title="No Keyword Stuffing" desc="AI ensures 1-2% keyword density. Natural, human-readable content." />
          <Feature icon={<Clock />} title="Save Hours" desc="What takes 2-3 hours manually, done in seconds. Focus on content creation." />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 pb-20 text-center sm:px-6">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-10">
          <h2 className="text-3xl font-bold">Ready to Rank Higher?</h2>
          <p className="mt-3 text-gray-400">
            Start with 3 free credits. No credit card required.
          </p>
          <Link
            href="/auth/signup"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 py-4 text-lg font-semibold text-white transition hover:opacity-90"
          >
            Get Started Free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} TubeSEO AI. All rights reserved.</p>
      </footer>
    </div>
  );
}

function DemoOutput({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
      <span className="text-violet-400">{icon}</span>
      <span className="text-gray-300">{label}</span>
    </div>
  );
}

function PipelineStep({ step, title, desc }: { step: number; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 transition hover:border-violet-500/20 hover:bg-white/[0.04]">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">
        {step}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400">{desc}</p>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400">{desc}</p>
    </div>
  );
}
