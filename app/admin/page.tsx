"use client";

import { useEffect, useState } from "react";
import { Users, DollarSign, Zap, TrendingUp, Loader2 } from "lucide-react";
import StatsCard from "@/components/admin/StatsCard";
import type { AdminStats } from "@/types";

const planColors: Record<string, string> = {
  free: "text-gray-400 bg-gray-400/10",
  starter: "text-blue-400 bg-blue-400/10",
  pro: "text-violet-400 bg-violet-400/10",
  agency: "text-fuchsia-400 bg-fuchsia-400/10",
};

const statusColors: Record<string, string> = {
  paid: "text-green-400 bg-green-400/10",
  created: "text-yellow-400 bg-yellow-400/10",
  failed: "text-red-400 bg-red-400/10",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your TubeSEO AI platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          icon={<Users className="h-4 w-4" />}
          label="Total Users"
          value={stats.totalUsers.toLocaleString()}
        />
        <StatsCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          subtext="From paid orders"
        />
        <StatsCard
          icon={<Zap className="h-4 w-4" />}
          label="Total Generations"
          value={stats.totalGenerations.toLocaleString()}
          subtext="API calls made"
        />
        <StatsCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Paid Users"
          value={stats.planBreakdown
            .filter((p) => p.plan !== "free")
            .reduce((s, p) => s + p.count, 0)
            .toString()}
          subtext="Starter + Pro + Agency"
        />
      </div>

      {/* Plan Breakdown */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-4 text-sm font-medium text-gray-400">Plan Distribution</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["free", "starter", "pro", "agency"].map((plan) => {
            const entry = stats.planBreakdown.find((p) => p.plan === plan);
            return (
              <div
                key={plan}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center"
              >
                <span
                  className={`inline-block rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
                    planColors[plan] || ""
                  }`}
                >
                  {plan}
                </span>
                <p className="mt-2 text-2xl font-bold text-white">
                  {entry?.count || 0}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Payments */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-4 text-sm font-medium text-gray-400">Recent Payments</h2>
        {stats.recentPayments.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No payments yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">User</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Plan</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Amount</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Status</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats.recentPayments.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 text-gray-300">{p.userName}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
                          planColors[p.plan] || ""
                        }`}
                      >
                        {p.plan}
                      </span>
                    </td>
                    <td className="py-3 text-gray-300">
                      ₹{(p.amount / 100).toFixed(0)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
                          statusColors[p.status] || ""
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
