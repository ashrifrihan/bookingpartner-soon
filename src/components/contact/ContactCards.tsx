"use client";

import React from "react";
import { SUPPORT_CONTACT } from "@/lib/site-contact";

export default function ContactCards() {
  const cards = [
    {
      title: "Call Support",
      description: "Get quick help for booking issues, cancellations, or urgent travel inquiries.",
      value: SUPPORT_CONTACT.phoneDisplay,
      href: SUPPORT_CONTACT.telHref,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-6a9 9 0 0118 0v6" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 15.5h-1.5a2.5 2.5 0 00-2.5 2.5v0" />
        </svg>
      ),
    },
    {
      title: "Email Support",
      description: "Contact us for payment issues, partnership requests, or general assistance.",
      value: "support@bookingpartner.lk",
      href: "mailto:support@bookingpartner.lk",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: "Support Hours",
      description: "Customer support available daily for booking and travel assistance.",
      value: "8:00 AM - 10:00 PM",
      href: null,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <section className="relative w-full py-6 z-10 max-w-[1440px] mx-auto px-6 xl:px-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card, idx) => {
          const CardContent = (
            <div className="group bg-white border border-slate-200/80 rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_45px_rgba(79,70,229,0.06)] hover:scale-[1.01] transition-all duration-300 text-left flex flex-col justify-between min-h-[190px] h-full">
              <div>
                {/* Icon Container */}
                <div className="w-11 h-11 rounded-2xl bg-indigo-50/70 border border-indigo-100/50 flex items-center justify-center text-indigo-600 mb-4 transition-transform duration-300 group-hover:scale-105">
                  {card.icon}
                </div>
                
                {/* Text Context */}
                <h3 className="text-sm font-black text-slate-800 tracking-tight leading-none mb-2">
                  {card.title}
                </h3>
                <p className="text-slate-400 font-medium text-[11px] leading-relaxed max-w-[240px]">
                  {card.description}
                </p>
              </div>

              {/* Actionable Value */}
              <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 select-all font-mono tracking-tight">
                  {card.value}
                </span>
                {card.href && (
                  <svg className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </div>
            </div>
          );

          if (card.href) {
            return (
              <a href={card.href} key={idx} className="block no-underline">
                {CardContent}
              </a>
            );
          }

          return <div key={idx}>{CardContent}</div>;
        })}
      </div>
    </section>
  );
}
