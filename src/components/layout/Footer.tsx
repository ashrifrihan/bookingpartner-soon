"use client";

import React from "react";
import Link from "next/link";
import { SUPPORT_CONTACT } from "@/lib/site-contact";

export default function Footer() {
  return (
    <footer className="w-full bg-slate-50/50 border-t border-slate-200/60 py-12 mt-auto font-sans relative z-10 text-slate-500">
      
      {/* Top Main Section */}
      <div className="max-w-[1440px] mx-auto px-6 xl:px-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 md:gap-12">
        
        {/* Column 1: Logo & Tagline Description (5-cols on desktop) */}
        <div className="md:col-span-5 space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7.5 h-7.5 rounded-xl bg-slate-900 flex items-center justify-center shadow-md shadow-slate-900/10">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 18v3a1 1 0 001 1h1a1 1 0 001-1v-3h10v3a1 1 0 001 1h1a1 1 0 001-1v-3m2-4V6a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3h12a3 3 0 003-3z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M6 11h12M9 14h.01M15 14h.01" />
              </svg>
            </div>
            <span className="text-base font-black text-slate-800 tracking-tight">
              BookingPartner<span className="text-indigo-600 font-bold">.lk</span>
            </span>
          </Link>
          <p className="text-[11px] font-semibold leading-relaxed text-slate-400 max-w-sm">
            Smart online bus reservations across Sri Lanka with real-time seat availability and secure booking.
          </p>
        </div>

        {/* Column 2: Quick Links (2-cols on desktop) */}
        <div className="md:col-span-2 space-y-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Quick Links
          </h4>
          <ul className="space-y-2 text-[11px] font-bold">
            <li>
              <Link href="/" className="hover:text-slate-800 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-slate-800 transition-colors">
                Search Buses
              </Link>
            </li>
            <li>
              <Link href="/#routes" className="hover:text-slate-800 transition-colors">
                Routes
              </Link>
            </li>
            <li>
              <Link href="/#services" className="hover:text-slate-800 transition-colors">
                Bus Partners
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-slate-800 transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Support Links (2-cols on desktop) */}
        <div className="md:col-span-2 space-y-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Support
          </h4>
          <ul className="space-y-2 text-[11px] font-bold">
            <li>
              <Link href="/contact" className="hover:text-slate-800 transition-colors">
                Help Center
              </Link>
            </li>
            <li>
              <Link href="/help" className="hover:text-slate-800 transition-colors">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-slate-800 transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-of-service" className="hover:text-slate-800 transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-slate-800 transition-colors">
                Booking Support
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact details (3-cols on desktop) */}
        <div className="md:col-span-3 space-y-3.5">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Contact
          </h4>
          <ul className="space-y-2.5 text-[11px] font-bold text-slate-400">
            <li className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <a href="mailto:support@bookingpartner.lk" className="hover:text-slate-800 transition-colors">
                support@bookingpartner.lk
              </a>
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a12.035 12.035 0 01-7.108-7.108c-.155-.44.01-1.29.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              <a href={SUPPORT_CONTACT.telHref} className="hover:text-slate-800 transition-colors">
                {SUPPORT_CONTACT.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Sri Lanka</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Legal Copyright Bar */}
      <div className="max-w-[1440px] mx-auto px-6 xl:px-12 mt-12 pt-6 border-t border-slate-200/50 flex flex-col sm:flex-row items-center justify-between text-[10px] font-black text-slate-400 gap-4">
        <span>© 2026 BookingPartner.lk. All rights reserved.</span>
        <span className="text-[9px] uppercase tracking-wider text-slate-350 select-none">
          Built for smarter travel.
        </span>
      </div>

    </footer>
  );
}
