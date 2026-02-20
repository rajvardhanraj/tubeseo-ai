"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Pencil,
  User as UserIcon,
  Zap,
  CreditCard,
} from "lucide-react";
import UserEditModal from "@/components/admin/UserEditModal";
import type { AdminUser } from "@/types";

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

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<{
    user: AdminUser;
    generations: Record<string, unknown>[];
    payments: Record<string, unknown>[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`);
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  if (!data) return <p className="text-gray-500">User not found</p>;

  const { user, generations, payments } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="rounded-xl border border-white/10 p-2 text-gray-400 hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
        <button
          onClick={() => setShowEdit(true)}
          className="ml-auto flex items-center gap-2 rounded-xl bg-violet-500/10 px-4 py-2 text-sm text-violet-400 hover:bg-violet-500/20"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 text-gray-500">
            <UserIcon className="h-4 w-4" />
            <span className="text-sm">Plan</span>
          </div>
          <span
            className={`mt-2 inline-block rounded-lg px-3 py-1 text-sm font-medium capitalize ${
              planColors[user.plan] || ""
            }`}
          >
            {user.plan}
          </span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 text-gray-500">
            <Zap className="h-4 w-4" />
            <span className="text-sm">Credits</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {user.credits.total - user.credits.used}
          </p>
          <p className="text-xs text-gray-500">
            {user.credits.used} used / {user.credits.total} total
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 text-gray-500">
            <CreditCard className="h-4 w-4" />
            <span className="text-sm">Joined</span>
          </div>
          <p className="mt-2 text-white">
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
          <p className="text-xs capitalize text-gray-500">{user.provider} sign-in</p>
        </div>
      </div>

      {/* Generation History */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-4 text-sm font-medium text-gray-400">
          Generation History ({generations.length})
        </h2>
        {generations.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">No generations yet</p>
        ) : (
          <div className="space-y-2">
            {generations.map((g) => (
              <div
                key={g._id as string}
                className="flex items-center justify-between rounded-xl border border-white/5 px-4 py-3"
              >
                <p className="text-sm text-gray-300 truncate max-w-[70%]">
                  {g.inputTitle as string}
                </p>
                <span className="text-xs text-gray-500">
                  {new Date(g.createdAt as string).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-4 text-sm font-medium text-gray-400">
          Payment History ({payments.length})
        </h2>
        {payments.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">No payments yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="pb-2 text-left text-xs text-gray-500">Plan</th>
                  <th className="pb-2 text-left text-xs text-gray-500">Amount</th>
                  <th className="pb-2 text-left text-xs text-gray-500">Status</th>
                  <th className="pb-2 text-left text-xs text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((p) => (
                  <tr key={p._id as string}>
                    <td className="py-2">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
                          planColors[p.plan as string] || ""
                        }`}
                      >
                        {p.plan as string}
                      </span>
                    </td>
                    <td className="py-2 text-gray-300">
                      ₹{((p.amount as number) / 100).toFixed(0)}
                    </td>
                    <td className="py-2">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
                          statusColors[p.status as string] || ""
                        }`}
                      >
                        {p.status as string}
                      </span>
                    </td>
                    <td className="py-2 text-gray-500">
                      {new Date(p.createdAt as string).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showEdit && (
        <UserEditModal
          user={user}
          onClose={() => setShowEdit(false)}
          onSave={() => {
            setShowEdit(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}
