"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight } from "lucide-react";

export function SiteNavbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3 backdrop-blur-2xl">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 shadow-[0_0_30px_rgba(34,211,238,0.12)]">
            <Shield className="h-5 w-5 text-cyan-300" />
          </div>

          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide text-white md:text-base">
              Cybotra
            </div>
            <div className="text-[10px] uppercase tracking-[0.28em] text-slate-500">
              by ReDefen
            </div>
          </div>
        </Link>

        {/* Center links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="#features"
            className="text-sm text-slate-400 transition-colors hover:text-white"
          >
            Features
          </Link>
          <Link
            href="#security"
            className="text-sm text-slate-400 transition-colors hover:text-white"
          >
            Security
          </Link>
          <Link
            href="#docs"
            className="text-sm text-slate-400 transition-colors hover:text-white"
          >
            Docs
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button
              variant="ghost"
              className="hidden text-slate-300 hover:bg-white/5 hover:text-white sm:inline-flex"
            >
              Sign In
            </Button>
          </Link>

          <Link href="/signup">
            <Button className="rounded-xl border border-cyan-400/20 bg-white text-black hover:bg-slate-200">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
