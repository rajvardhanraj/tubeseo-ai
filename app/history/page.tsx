"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Clock, ChevronDown, ChevronUp, FileText, ExternalLink } from "lucide-react";

interface HistoryItem {
  _id: string;
  inputTitle: string;
  result: {
    seoScore: number;
    primaryKeyword: string;
    metadata: { category: string };
  };
  createdAt: string;
}

export default function History() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [generations, setGenerations] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchHistory();
    }
  }, [session, page]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/history?page=${page}&limit=10`);
      if (res.ok) {
        const data = await res.json();
        setGenerations(data.generations);
        setTotalPages(data.pagination.pages);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">Generation History</h1>
        <p className="mt-1 text-gray-400">
          View and revisit your past SEO generations.
        </p>
      </div>

      {generations.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
          <FileText className="mx-auto mb-4 h-12 w-12 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-300">No generations yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Go to the dashboard to create your first SEO generation.
          </p>
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-4 rounded-xl bg-violet-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-600"
          >
            Go to Dashboard
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {generations.map((gen) => (
              <div
                key={gen._id}
                className="rounded-xl border border-white/10 bg-white/[0.02] transition hover:border-white/20"
              >
                <button
                  onClick={() =>
                    setExpandedId(expandedId === gen._id ? null : gen._id)
                  }
                  className="flex w-full items-center justify-between p-4 text-left"
                >
                  <div className="flex-1">
                    <p className="font-medium text-white">{gen.inputTitle}</p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(gen.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="rounded bg-white/5 px-2 py-0.5">
                        {gen.result.metadata.category}
                      </span>
                      <span
                        className={`font-medium ${
                          gen.result.seoScore >= 80
                            ? "text-green-400"
                            : gen.result.seoScore >= 60
                            ? "text-yellow-400"
                            : "text-red-400"
                        }`}
                      >
                        Score: {gen.result.seoScore}/100
                      </span>
                    </div>
                  </div>
                  {expandedId === gen._id ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </button>
                {expandedId === gen._id && (
                  <div className="border-t border-white/5 px-4 py-3 text-sm text-gray-400">
                    <p>
                      <span className="text-gray-500">Primary Keyword:</span>{" "}
                      <span className="text-violet-400">
                        {gen.result.primaryKeyword}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg bg-white/5 px-4 py-2 text-sm text-gray-400 hover:bg-white/10 disabled:opacity-30"
              >
                Previous
              </button>
              <span className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg bg-white/5 px-4 py-2 text-sm text-gray-400 hover:bg-white/10 disabled:opacity-30"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
