"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SUPPORT_CONTACT } from "@/lib/site-contact";

export default function NotFoundPage() {
  return (
    <div
      className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden bg-[#F8FAFC]"
      style={{
        background: "linear-gradient(180deg, #99CFFD 0%, #EBF5FF 15%, #F8FAFC 35%, #F8FAFC 100%)",
      }}
    >
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
        <div className="w-full max-w-[1100px] mx-auto">
          {/* Main Card */}
          <div className="bg-white border border-slate-200/80 rounded-[28px] shadow-3xs overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 items-center">

              {/* Left Content */}
              <div className="p-8 sm:p-10 lg:p-12 space-y-5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  404 Not Found
                </span>

                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-tight">
                  Oops! We couldn&apos;t find that page.
                </h1>

                <p className="text-sm font-medium text-slate-500 leading-relaxed max-w-sm">
                  The page you are looking for doesn&apos;t exist or has been removed from BookingPartner.lk.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    Back to Home
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </Link>
                  <Link
                    href="/search"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all"
                  >
                    Search Routes
                  </Link>
                </div>
              </div>

              {/* Right - Giant 404 */}
              <div className="hidden md:flex items-center justify-center bg-slate-50/60 p-8 lg:p-12">
                <span className="text-[140px] lg:text-[180px] font-black text-slate-200 leading-none select-none tracking-tighter">
                  404
                </span>
              </div>

            </div>
          </div>

          {/* Help Link Below Card */}
          <div className="flex items-center justify-center gap-4 pt-6 text-[11px]">
            <Link
              href="/contact"
              className="text-slate-500 hover:text-slate-700 font-semibold transition-colors"
            >
              Contact Support
            </Link>
            <span className="text-slate-300">/</span>
            <a
              href={SUPPORT_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-emerald-600 font-semibold transition-colors"
            >
              WhatsApp Help
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
