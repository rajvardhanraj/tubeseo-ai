"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Sparkles, Loader2 } from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Free",
    credits: 10,
    price: 0,
    period: "forever",
    features: [
      "3 description credits",
      "SEO descriptions",
      "Ranked tags",
      "Hashtags",
      "Alternative titles",
      "SEO score",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    credits: 100,
    price: 49,
    period: "/month",
    features: [
      "50 credits per month",
      "All Free features",
      "Generation history",
      "Priority processing",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    credits: 400,
    price: 99,
    period: "/month",
    popular: true,
    features: [
      "200 credits per month",
      "All Starter features",
      "Bulk generation",
      "Export to CSV",
      "Priority support",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    credits: 10000,
    price: 499,
    period: "/month",
    features: [
      "1000 credits per month",
      "All Pro features",
      "API access",
      "Team members",
      "Custom integrations",
      "Dedicated support",
    ],
  },
];

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function Pricing() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleUpgrade = async (planId: string) => {
    if (!session) {
      router.push("/auth/signup");
      return;
    }

    if (planId === "free") return;

    setLoadingPlan(planId);

    try {
      const res = await fetch("/api/payment/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to create order");
        return;
      }

      // Load Razorpay checkout
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "TubeSEO AI",
        description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
        order_id: data.orderId,
        handler: async function (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) {
          // Verify payment
          const verifyRes = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });

          if (verifyRes.ok) {
            router.push("/dashboard");
            router.refresh();
          } else {
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          email: session.user?.email,
          name: session.user?.name,
        },
        theme: {
          color: "#8b5cf6",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Simple, Credit-Based Pricing</h1>
        <p className="mt-3 text-gray-400">
          1 generation = 1 credit. No hidden fees. Cancel anytime.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`relative rounded-2xl border p-6 transition ${
              plan.popular
                ? "border-violet-500/50 bg-gradient-to-b from-violet-500/10 to-transparent"
                : "border-white/10 bg-white/[0.02]"
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3 w-3" /> Most Popular
                </span>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <div className="mt-2">
                <span className="text-3xl font-bold text-white">
                  {plan.price === 0 ? "Free" : `₹${plan.price}`}
                </span>
                {plan.price > 0 && (
                  <span className="text-gray-400">{plan.period}</span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-400">
                {plan.credits} credit{plan.credits !== 1 ? "s" : ""}
                {plan.price > 0 ? " per month" : ""}
              </p>
            </div>

            <ul className="mb-6 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-gray-300">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-violet-400" />
                  {feature}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleUpgrade(plan.id)}
              disabled={loadingPlan === plan.id}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                plan.popular
                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white hover:opacity-90"
                  : plan.id === "free"
                  ? "bg-white/5 text-gray-300 hover:bg-white/10"
                  : "bg-white/10 text-white hover:bg-white/20"
              } disabled:opacity-50`}
            >
              {loadingPlan === plan.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : plan.id === "free" ? (
                session ? "Current Plan" : "Get Started"
              ) : (
                `Upgrade to ${plan.name}`
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
    </div>
  );
}
