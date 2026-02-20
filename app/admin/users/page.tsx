"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil } from "lucide-react";
import DataTable from "@/components/admin/DataTable";
import UserEditModal from "@/components/admin/UserEditModal";
import type { AdminUser } from "@/types";

const planColors: Record<string, string> = {
  free: "text-gray-400 bg-gray-400/10",
  starter: "text-blue-400 bg-blue-400/10",
  pro: "text-violet-400 bg-violet-400/10",
  agency: "text-fuchsia-400 bg-fuchsia-400/10",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search) params.set("search", search);
      const res = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || []);
      setTotalPages(data.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchUsers, search]);

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "plan",
      label: "Plan",
      render: (u: AdminUser) => (
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
            planColors[u.plan] || ""
          }`}
        >
          {u.plan}
        </span>
      ),
    },
    {
      key: "credits",
      label: "Credits",
      render: (u: AdminUser) => (
        <span className="text-gray-400">
          {u.credits.total - u.credits.used} / {u.credits.total}
        </span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (u: AdminUser) => (
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-medium capitalize ${
            u.role === "admin"
              ? "bg-amber-400/10 text-amber-400"
              : "bg-gray-400/10 text-gray-400"
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (u: AdminUser) => (
        <span className="text-gray-500">
          {new Date(u.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (u: AdminUser) => (
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`/admin/users/${u._id}`)}
            className="rounded-lg border border-white/10 p-1.5 text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setEditUser(u)}
            className="rounded-lg border border-white/10 p-1.5 text-gray-400 transition hover:bg-white/5 hover:text-violet-400"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="mt-1 text-sm text-gray-500">Manage all registered users</p>
      </div>

      <DataTable
        columns={columns as Parameters<typeof DataTable>[0]["columns"]}
        data={users as unknown as Record<string, unknown>[]}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search by name or email..."
      />

      {editUser && (
        <UserEditModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSave={() => {
            setEditUser(null);
            fetchUsers();
          }}
        />
      )}
    </div>
  );
}
