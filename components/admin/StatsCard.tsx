"use client";

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext?: string;
}

export default function StatsCard({ icon, label, value, subtext }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="flex items-center gap-2 text-gray-500">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {subtext && <p className="mt-1 text-xs text-gray-500">{subtext}</p>}
    </div>
  );
}
