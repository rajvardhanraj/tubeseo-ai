"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Crown,
  Zap,
  CreditCard,
  Calendar,
  Loader2,
  ShieldCheck,
  IndianRupee,
  CircleCheckBig,
  Clock,
  CircleX,
} from "lucide-react";

interface ProfileData {
  user: {
    name: string;
    email: string;
    image?: string;
    provider: "credentials" | "google";
    plan: string;
    credits: { total: number; used: number };
    createdAt: string;
  };
  payments: {
    _id: string;
    plan: string;
    amount: number;
    currency: string;
    status: "created" | "paid" | "failed";
    createdAt: string;
  }[];
}

const planLabels: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
  agency: "Agency",
};

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  paid: {
    label: "Paid",
    color: "text-green-400 bg-green-500/10",
    icon: <CircleCheckBig className="h-3.5 w-3.5" />,
  },
  created: {
    label: "Pending",
    color: "text-yellow-400 bg-yellow-500/10",
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  failed: {
    label: "Failed",
    color: "text-red-400 bg-red-500/10",
    icon: <CircleX className="h-3.5 w-3.5" />,
  },
};

export default function ProfilePage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (authStatus === "authenticated") {
      fetchProfile();
    }
  }, [authStatus, router]);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to load profile");
        return;
      }

      setProfile(data);
    } catch {
      setError("Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (authStatus === "loading" || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-center text-red-400">
          {error}
        </p>
      </div>
    );
  }

  if (!profile) return null;

  const { user, payments } = profile;
  const remaining = user.credits.total - user.credits.used;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="mt-1 text-gray-400">Your account details and purchase history</p>
      </div>

      {/* User Info Card */}
      <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
          <User className="h-5 w-5 text-violet-400" />
          Account Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Name */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Name
            </p>
            <p className="flex items-center gap-2 text-white">
              <User className="h-4 w-4 text-gray-500" />
              {user.name}
            </p>
          </div>

          {/* Email */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Email
            </p>
            <p className="flex items-center gap-2 text-white">
              <Mail className="h-4 w-4 text-gray-500" />
              {user.email}
            </p>
          </div>

          {/* Plan */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Plan
            </p>
            <p className="flex items-center gap-2 text-white">
              <Crown className="h-4 w-4 text-yellow-500" />
              {planLabels[user.plan] || user.plan}
            </p>
          </div>

          {/* Credits */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Credits
            </p>
            <p className="flex items-center gap-2 text-white">
              <Zap className="h-4 w-4 text-violet-400" />
              {remaining} remaining
              <span className="text-sm text-gray-500">
                ({user.credits.used} / {user.credits.total} used)
              </span>
            </p>
          </div>

          {/* Provider */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Sign-in Method
            </p>
            <p className="flex items-center gap-2 text-white">
              <ShieldCheck className="h-4 w-4 text-gray-500" />
              {user.provider === "google" ? "Google" : "Email & Password"}
            </p>
          </div>

          {/* Member Since */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
              Member Since
            </p>
            <p className="flex items-center gap-2 text-white">
              <Calendar className="h-4 w-4 text-gray-500" />
              {new Date(user.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Purchase History */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
          <CreditCard className="h-5 w-5 text-violet-400" />
          Purchase History
        </h2>

        {payments.length === 0 ? (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-8 text-center">
            <IndianRupee className="mx-auto mb-3 h-8 w-8 text-gray-600" />
            <p className="text-gray-400">No purchases yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Your payment history will appear here when you upgrade your plan.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => {
              const cfg = statusConfig[payment.status];
              return (
                <div
                  key={payment._id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                      <Crown className="h-5 w-5 text-violet-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {planLabels[payment.plan] || payment.plan} Plan
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(payment.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-white">
                      {payment.currency === "INR" ? "\u20B9" : payment.currency}{" "}
                      {(payment.amount / 100).toLocaleString("en-IN")}
                    </p>
                    <span
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.color}`}
                    >
                      {cfg.icon}
                      {cfg.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
