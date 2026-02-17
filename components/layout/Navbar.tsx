"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import {
  Zap,
  Menu,
  X,
  LayoutDashboard,
  Clock,
  CreditCard,
  LogOut,
  User,
  Tv,
} from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">
            Tube<span className="text-violet-400">SEO</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1 md:flex">
          {session ? (
            <>
              <NavLink href="/dashboard" icon={<LayoutDashboard className="h-4 w-4" />}>
                Dashboard
              </NavLink>
              <NavLink href="/channel-profiles" icon={<Tv className="h-4 w-4" />}>
                Channels
              </NavLink>
              <NavLink href="/profile" icon={<User className="h-4 w-4" />}>
                Profile
              </NavLink>
              <NavLink href="/history" icon={<Clock className="h-4 w-4" />}>
                History
              </NavLink>
              <NavLink href="/pricing" icon={<CreditCard className="h-4 w-4" />}>
                Pricing
              </NavLink>
              <div className="ml-3 flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-sm text-gray-300">
                  <User className="h-3.5 w-3.5" />
                  {session.user?.name?.split(" ")[0]}
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink href="/pricing" icon={<CreditCard className="h-4 w-4" />}>
                Pricing
              </NavLink>
              <Link
                href="/auth/signin"
                className="ml-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
              >
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-gray-400 hover:bg-white/5 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-white/5 bg-gray-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {session ? (
              <>
                <MobileLink href="/dashboard" onClick={() => setMobileOpen(false)}>
                  Dashboard
                </MobileLink>
                <MobileLink href="/channel-profiles" onClick={() => setMobileOpen(false)}>
                  Channels
                </MobileLink>
                <MobileLink href="/profile" onClick={() => setMobileOpen(false)}>
                  Profile
                </MobileLink>
                <MobileLink href="/history" onClick={() => setMobileOpen(false)}>
                  History
                </MobileLink>
                <MobileLink href="/pricing" onClick={() => setMobileOpen(false)}>
                  Pricing
                </MobileLink>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="mt-2 w-full rounded-lg bg-red-500/10 px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/20"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <MobileLink href="/pricing" onClick={() => setMobileOpen(false)}>
                  Pricing
                </MobileLink>
                <MobileLink href="/auth/signin" onClick={() => setMobileOpen(false)}>
                  Sign In
                </MobileLink>
                <MobileLink href="/auth/signup" onClick={() => setMobileOpen(false)}>
                  Get Started Free
                </MobileLink>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
    >
      {icon}
      {children}
    </Link>
  );
}

function MobileLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="rounded-lg px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
    >
      {children}
    </Link>
  );
}
