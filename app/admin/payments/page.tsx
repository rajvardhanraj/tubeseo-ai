"use client";

import { useCallback, useEffect, useState } from "react";
import DataTable from "@/components/admin/DataTable";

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

type Payment = {
  _id: string;
  user: { name: string; email: string };
  plan: string;
  amount: number;
  status: string;
  createdAt: string;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("");
  const [plan, setPlan] = useState("");

  const fetchPayments = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (status) params.set("status", status);
    if (plan) params.set("plan", plan);
    const res = await fetch(`/api/admin/payments?${params}`);
    const data = await res.json();
    setPayments(data.payments || []);
    setTotalPages(data.totalPages || 1);
  }, [page, status, plan]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const columns = [
    {
      key: "user",
      label: "User",
      render: (p: Payment) => (
        <div>
          <p className="text-sm text-gray-200">{p.user?.name || "—"}</p>
          <p className="text-xs text-gray-500">{p.user?.email || ""}</p>
        </div>
      ),
    },
    {
      key: "plan",
      label: "Plan",
      render: (p: Payment) => (
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
            planColors[p.plan] || ""
          }`}
        >
          {p.plan}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (p: Payment) => (
        <span className="text-gray-300">₹{(p.amount / 100).toFixed(0)}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (p: Payment) => (
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
            statusColors[p.status] || ""
          }`}
        >
          {p.status}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (p: Payment) => (
        <span className="text-gray-500">
          {new Date(p.createdAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Payments</h1>
        <p className="mt-1 text-sm text-gray-500">All payment transactions</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="created">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={plan}
          onChange={(e) => { setPlan(e.target.value); setPage(1); }}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="">All Plans</option>
          <option value="starter">Starter</option>
          <option value="pro">Pro</option>
          <option value="agency">Agency</option>
        </select>
      </div>

      <DataTable
        columns={columns as Parameters<typeof DataTable>[0]["columns"]}
        data={payments as unknown as Record<string, unknown>[]}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
