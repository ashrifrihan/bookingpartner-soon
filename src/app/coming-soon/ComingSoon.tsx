"use client";

// ─── ComingSoon.tsx ──────────────────────────────────────────────────────────
// Pre-launch page. Dark navy design, working EN / සි / த switch, GSAP +
// ScrollTrigger animation (skipped for "reduce motion"), first routes,
// SMS early access (POST /api/v1/public/launch-waitlist) and owner contact.
// Everything is visible without JavaScript animation; GSAP only moves things.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { Caveat, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { copy, LANGS, type Lang } from "./copy";
import { LIVE_EAST, LIVE_WEST, LK_OUTLINE_HREF, LK_VIEWBOX, PROVINCE_LABELS, ROUTE_AKKARAIPATTU, ROUTE_KALMUNAI, TOWNS, VIA_TOWNS } from "./lk-map";
import { OWNER_CONTACT } from "@/lib/site-contact";
import "./coming-soon.css";

const hand = Caveat({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-hand", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["500", "600", "700"], variable: "--font-si", display: "swap" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["500", "600", "700"], variable: "--font-ta", display: "swap" });

const LANG_LABEL: Record<Lang, string> = { en: "EN", si: "සි", ta: "த" };
const STORAGE_KEY = "bp-lang";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type FormState = { kind: "idle" | "busy" | "ok" | "error"; key?: "errPhone" | "errSave" | "errRate" | "busy" | "ok"; masked?: string };

/** Sri Lankan mobile, 10 digits: 07XXXXXXXX. Returns the digits or null. */
function toMobile10(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  return /^07\d{8}$/.test(d) ? d : null;
}

function Words({ text }: { text: string }) {
  return (
    <span className="words">
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="mask"><span className="w">{w}</span></span>
      ))}
    </span>
  );
}

export default function ComingSoon() {
  const root = useRef<HTMLDivElement>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [scrolled, setScrolled] = useState(false);
  const [phone, setPhone] = useState("");
  const [trap, setTrap] = useState("");
  const [form, setForm] = useState<FormState>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const t = copy[lang];

  // Remember the visitor's language.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && (LANGS as readonly string[]).includes(saved)) setLang(saved as Lang);
    } catch { /* private mode: keep English */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Page animation (runs once).
  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.timeline({ defaults: { ease: "power4.out" } })
          .from(".top .wrap > *", { y: -16, opacity: 0, duration: 0.7, stagger: 0.08 })
          .from(".status", { y: 14, opacity: 0, duration: 0.7 }, "-=.4")
          .from(".headline .w", { yPercent: 110, opacity: 0, rotate: 4, duration: 1, stagger: 0.05 }, "-=.45")
          .from(".chip", { scale: 0, rotate: -40, duration: 0.7, stagger: 0.08, ease: "back.out(2.2)" }, "-=.7")
          .from(".photo", { scale: 0.3, rotate: -40, opacity: 0, duration: 0.9, ease: "back.out(1.8)" }, "-=.75")
          .from(".hero .lede, .hero .ctas", { y: 16, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=.55");

        gsap.to(".live", { boxShadow: "0 0 0 8px rgba(74,222,128,0)", duration: 1.4, repeat: -1, ease: "power1.out" });
        gsap.utils.toArray<HTMLElement>(".cloud").forEach((c, i) => {
          gsap.to(c, { x: i % 2 ? -70 : 70, y: i % 3 ? 14 : -10, duration: 14 + i * 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
        });
        gsap.to(".photo", { y: -6, rotate: -3, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.6 });

        gsap.utils.toArray<HTMLElement>(".sec-head").forEach((el) => {
          gsap.from(el, { y: 50, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
        // A bus drives the road: Colombo → Kalmunai → Akkaraipattu, then starts again.
        {
          const track = root.current!.querySelector<SVGPathElement>("#lk-track")!;
          const bus = root.current!.querySelector<SVGGElement>("#lk-bus")!;
          const len = track.getTotalLength(), st = { p: 0 };
          const place = () => { const q = track.getPointAtLength(len * st.p); bus.setAttribute("transform", `translate(${q.x} ${q.y})`); };
          gsap.timeline({ repeat: -1, delay: 0.6 })
            .to(st, { p: 1, duration: 7, ease: "power1.inOut", onUpdate: place })
            .to(bus, { opacity: 0, duration: 0.4 }, "+=1.2")
            .call(() => { st.p = 0; place(); })
            .to(bus, { opacity: 1, duration: 0.4 });
        }
        gsap.from(".lkmap", { y: 40, scale: 0.96, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".lkmap", start: "top 90%" } });
        gsap.from(".route-list li", { x: 24, duration: 0.8, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".route-list", start: "top 90%" } });
        gsap.utils.toArray<HTMLElement>(".pulse").forEach((p, i) => {
          gsap.fromTo(p, { left: "0%" }, { left: "100%", duration: 1.4, ease: "power1.inOut", repeat: -1, repeatDelay: 1.4, delay: i * 1.4 });
        });
        gsap.from(".node", { y: 20, duration: 0.8, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".flow", start: "top 90%" } });
        gsap.fromTo(".arrow", { strokeDasharray: 160, strokeDashoffset: 160 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", scrollTrigger: { trigger: ".note", start: "top 85%" } });
        gsap.fromTo(".soon", { yPercent: 20 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".stage", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo("#card", { rotateX: 14, y: 50, transformPerspective: 900 }, { rotateX: 0, y: 0, ease: "none", scrollTrigger: { trigger: ".stage", start: "top 90%", end: "top 35%", scrub: true } });
        gsap.timeline({ scrollTrigger: { trigger: "#card", start: "top 75%" } })
          .from(".rail", { scaleY: 0, duration: 1, ease: "power2.inOut" })
          .from(".step", { x: -16, duration: 0.5, stagger: 0.14, ease: "power3.out" }, "<.1");
        gsap.fromTo(".ring", { scale: 1, opacity: 0.9 }, { scale: 1.6, opacity: 0, duration: 1.6, repeat: -1, ease: "power1.out", delay: 2 });
        gsap.from(".feature", { y: 60, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".features", start: "top 85%" } });
        gsap.from(".path", { y: 60, duration: 1, stagger: 0.14, ease: "power3.out", scrollTrigger: { trigger: ".paths", start: "top 85%" } });
        gsap.from(".ticks li", { x: 20, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ticks", start: "top 88%" } });
        gsap.from(".letter > *", { y: 24, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".letter", start: "top 85%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (trap) return; // bot filled the hidden field
    const mobile = toMobile10(phone);
    if (!mobile) { setForm({ kind: "error", key: "errPhone" }); return; }
    setForm({ kind: "busy", key: "busy" });
    try {
      const res = await fetch("/api/v1/public/launch-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: mobile, language: lang, consent: true }),
      });
      if (res.status === 429) { setForm({ kind: "error", key: "errRate" }); return; }
      if (!res.ok) throw new Error(String(res.status));
      setPhone("");
      setForm({ kind: "ok", key: "ok", masked: `${mobile.slice(0, 3)} ••• ••${mobile.slice(-2)}` });
    } catch {
      setForm({ kind: "error", key: "errSave" });
    }
  }

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(OWNER_CONTACT.local);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* the number is still selectable text */ }
  }

  const statusText = form.key ? t[form.key].replace("{n}", form.masked ?? "") : "";

  return (
    <div ref={root} className={`bp-cs ${hand.variable} ${sinhala.variable} ${tamil.variable}`} data-lang={lang}>
      <div className="sky" aria-hidden="true">
        {["c1", "c2", "c3", "c4", "c5", "c6"].map((c) => <div key={c} className={`cloud ${c}`} />)}
      </div>

      <header className={`top gutter${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="brand" href="#hero" aria-label="bookingpartner.lk home">
            <Image className="logo-wide" src="/brand/bookingpartner-wordmark.webp" alt="bookingpartner.lk" width={1099} height={144} priority />
            <Image className="logo-icon" src="/brand/bookingpartner-app-icon-96.png" alt="bookingpartner.lk" width={40} height={40} priority />
          </a>
          <div className="top-right">
            <div className="langs" role="group" aria-label="Language">
              <div
                className="lang-indicator"
                aria-hidden="true"
                style={{
                  transform: `translateX(${LANGS.indexOf(lang) * 44}px)`,
                  width: "42px",
                  opacity: 1,
                }}
              />
              {LANGS.map((l) => (
                <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{LANG_LABEL[l]}</button>
              ))}
            </div>
            <a className="pill-link" href="#owners">{t.navOwners}</a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero gutter" id="hero">
          <span className="status"><span className="live" aria-hidden="true" />{t.status}</span>
          <h1 className="headline" aria-label={`${t.hl1} ${t.hl2} ${t.hl3}`}>
            <span className="line" aria-hidden="true">
              <Words text={t.hl1} />
              <span className="chips">
                <span className="chip si" title="සිංහල"><span>සි</span></span>
                <span className="chip ta" title="தமிழ்"><span>த</span></span>
                <span className="chip en" title="English"><span>En</span></span>
              </span>
            </span>
            <span className="line faded" aria-hidden="true"><Words text={t.hl2} /></span>
            <span className="line" aria-hidden="true">
              <span className="photo"><Image src="/images/premium_luxury_bus.webp" alt="" width={120} height={120} priority /></span>
              <Words text={t.hl3} />
            </span>
          </h1>
          <p className="lede">{t.lede}</p>
          <div className="ctas">
            <a className="btn" href="#early">{t.ctaNotify}</a>
            <a className="more" href="#owners">{t.ctaOwners}</a>
          </div>
        </section>

        <section className="section gutter gap-sec" id="why" aria-labelledby="gap-title">
          <div className="wrap gap">
            <p className="kicker">{t.gapKicker}</p>
            <h2 id="gap-title">{t.gapTitle}</h2>
            <p className="sec-sub">{t.gapSub}</p>
            <div className="flow" aria-hidden="true">
              <div className="node"><span className="node-ico op"><BusIcon /></span><span>{t.gOp}</span></div>
              <span className="pipe"><span className="pulse" /></span>
              <div className="node"><span className="node-ico seat"><SeatWhiteIcon /></span><span>{t.gSeats}</span></div>
              <span className="pipe"><span className="pulse" /></span>
              <div className="node"><span className="node-ico you"><PersonIcon /></span><span>{t.gYou}</span></div>
            </div>
          </div>
        </section>

        <section className="section gutter routes-sec" id="routes" aria-labelledby="routes-title">
          <div className="wrap routes-wrap">
            <div className="routes-text">
              <p className="kicker">{t.routesKicker}</p>
              <h2 id="routes-title">{t.routesTitle}</h2>
              <ul className="route-list">
                {[
                  { id: "r1", town: t.cKalmunai, time: t.rt1Time },
                  { id: "r2", town: t.cAkkaraipattu, time: t.rt2Time },
                ].map((r) => (
                  <li key={r.id}>
                    <span>{t.cColombo}</span><span className="swap" aria-label="both ways">⇄</span><span>{r.town}</span>
                    <span className="rt-time">{r.time}</span>
                  </li>
                ))}
              </ul>
              <p className="routes-more">{t.routesMore}</p>
              <p className="routes-note">{t.routesNote}</p>
            </div>
            <LkMap t={t} />
          </div>
        </section>

        <section className="section gutter" id="preview" aria-labelledby="preview-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">{t.previewKicker}</p>
              <h2 id="preview-title">{t.previewTitle}</h2>
            </div>
            <div className="note">
              <svg viewBox="0 0 54 56" aria-hidden="true"><path className="arrow" d="M44 4 C 18 6, 6 20, 16 30 C 24 38, 34 28, 24 22 C 12 16, 6 34, 10 50 M 4 43 L 10 51 L 17 45" /></svg>
              <p>{t.note}</p>
            </div>
            <div className="stage">
              <div className="soon" aria-hidden="true">Soon</div>
              <div className="card" id="card">
                <div className="card-head"><h3>{t.cardTitle}</h3><span className="sample">{t.sample}</span></div>
                <div className="steps-wrap">
                  <span className="rail" aria-hidden="true" />
                  <ol className="steps">
                    <Step icon={<SearchIcon />} title={t.t1} meta={t.t1m} />
                    <Step icon={<SeatIcon />} title={t.t2} meta={t.t2m} />
                    <Step icon={<QrIcon />} title={t.t3} meta={t.t3m} />
                    <Step icon={<SmsIcon />} title={t.t4} meta={t.t4m} />
                    <Step icon={<BusIcon />} title={t.t5} meta={t.t5m} next />
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section gutter" aria-labelledby="hl-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">{t.hlKicker}</p>
              <h2 id="hl-title">{t.hlTitle}</h2>
            </div>
            <div className="features">
              <Feature icon={<SeatIcon />} title={t.f1t} body={t.f1b} />
              <Feature icon={<QrIcon />} title={t.f2t} body={t.f2b} />
              <Feature icon={<SmsIcon />} title={t.f3t} body={t.f3b} />
            </div>
          </div>
        </section>

        <section className="section gutter" id="join" aria-labelledby="join-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="kicker">{t.joinKicker}</p>
              <h2 id="join-title">{t.joinTitle}</h2>
            </div>
            <div className="paths">
              <article className="path rider" id="early">
                <span className="tag">{t.aTag}</span>
                <h3>{t.aTitle}</h3>
                <p className="path-body">{t.aBody}</p>
                <form className="form" onSubmit={onSubmit} noValidate>
                  <div className="hp" aria-hidden="true">
                    <input type="text" name="company" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                  </div>
                  <div className="field">
                    <input
                      id="launch-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="0771234567"
                      maxLength={10} pattern="07[0-9]{8}"
                      aria-label={t.eaLabel} aria-describedby="launch-msg launch-fine" aria-invalid={form.kind === "error"}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                        if (form.kind === "error") setForm({ kind: "idle" });
                      }}
                    />
                  </div>
                  <button className="btn wide" type="submit" disabled={form.kind === "busy"}>{t.eaButton}</button>
                  <p id="launch-msg" role="status" aria-live="polite" className={`msg${form.kind === "error" ? " err" : form.kind === "ok" ? " ok" : ""}`}>{statusText}</p>
                  <p id="launch-fine" className="fine">{t.aFine} <a href="/privacy-policy">{t.privacy}</a></p>
                </form>
              </article>

              <article className="path owner" id="owners">
                <span className="tag">{t.bTag}</span>
                <h3>{t.bTitle}</h3>
                <p className="path-body">{t.bBody}</p>
                <ul className="ticks">
                  {[t.b1, t.b2, t.b3].map((b, i) => (
                    <li key={i}><span className="tick" aria-hidden="true"><TickIcon /></span><span>{b}</span></li>
                  ))}
                </ul>
                <div className="reach">
                  <p className="reach-label">{t.bCall}</p>
                  <div className="number">
                    <strong>{OWNER_CONTACT.display}</strong>
                    <button type="button" className="copy" onClick={copyNumber}>{copied ? t.copied : t.copy}</button>
                  </div>
                  <div className="reach-actions">
                    <a className="btn wa" href={OWNER_CONTACT.whatsappOwnerUrl} target="_blank" rel="noopener noreferrer">{t.owWa}</a>
                    <a className="btn ghost" href={OWNER_CONTACT.telHref}>{t.owTel}</a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section gutter note-sec" aria-labelledby="note-title">
          <div className="letter">
            <Image className="letter-icon" src="/brand/bookingpartner-app-icon-192.png" alt="" width={56} height={56} />
            <h2 id="note-title">{t.noteTitle}</h2>
            <p>{t.noteBody}</p>
            <p className="sign">— {t.noteSign}</p>
          </div>
        </section>
      </main>

      <footer className="gutter">
        <div className="wrap">
          <Image className="foot-logo" src="/brand/bookingpartner-wordmark.webp" alt="bookingpartner.lk" width={1099} height={144} />
          <nav className="flinks" aria-label="Footer">
            <a href="/about">{t.fAbout}</a>
            <a href="/contact">{t.fContact}</a>
            <a href="/privacy-policy">{t.privacy}</a>
            <a href="/terms-of-service">{t.fTerms}</a>
          </nav>
          <span>{t.fCopy}</span>
        </div>
      </footer>
    </div>
  );
}

function Step({ icon, title, meta, next = false }: { icon: ReactNode; title: string; meta: string; next?: boolean }) {
  return (
    <li className={`step${next ? " next" : ""}`}>
      <span className="ico" aria-hidden="true">{next && <span className="ring" />}{icon}</span>
      <div><strong>{title}</strong><span className="meta">{meta}</span></div>
    </li>
  );
}

function Feature({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <article className="feature">
      <span className="ico" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  );
}

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#1268F3" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
);
const SeatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#7C4DFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h7a3 3 0 0 1 3 3v6H7z" /><path d="M5 13h14v3H5zM7 16v4M17 16v4" /></svg>
);
const QrIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#10A66A" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 20h2M20 14v2" /></svg>
);
const SmsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#E2521B" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16v10H9l-5 4z" /><path d="M8 10h8M8 13h5" /></svg>
);
const BusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="15" rx="3" /><path d="M5 11h14M8 18v2.5M16 18v2.5" /><circle cx="8.5" cy="14.5" r=".6" fill="#fff" /><circle cx="15.5" cy="14.5" r=".6" fill="#fff" /></svg>
);
const TickIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#3DDC97" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const SeatWhiteIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h7a3 3 0 0 1 3 3v6H7z" /><path d="M5 13h14v3H5zM7 16v4M17 16v4" /></svg>
);
const PersonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
);

type Copy = (typeof copy)["en"];
const PROVINCE_KEY: Record<string, keyof Copy> = { "1": "p1", "2": "p2", "3": "p3", "4": "p4", "5": "p5", "6": "p6", "7": "p7", "8": "p8", "9": "p9" };

function LkMap({ t }: { t: Copy }) {
  const c = TOWNS.colombo, k = TOWNS.kalmunai, a = TOWNS.akkaraipattu;
  return (
    <figure className="lkmap" aria-hidden="true">
      <svg viewBox={LK_VIEWBOX}>
        <defs>
          <radialGradient id="lk-glowBlue" cx="62%" cy="56%" r="42%"><stop offset="0" stopColor="#2E8BFF" stopOpacity=".38" /><stop offset="1" stopColor="#2E8BFF" stopOpacity="0" /></radialGradient>
          <pattern id="lk-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.6" fill="#ffffff" fillOpacity=".09" /></pattern>
          <filter id="lk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        <g className="lk-land">
          <use href={LK_OUTLINE_HREF} fill="#123569" />
          <use href={LK_OUTLINE_HREF} fill="url(#lk-glowBlue)" />
          <use href={LK_OUTLINE_HREF} fill="url(#lk-dots)" />
          <path className="lk-live" d={LIVE_WEST} />
          <path className="lk-live" d={LIVE_EAST} />
          <use href={LK_OUTLINE_HREF} className="lk-borders" />
        </g>
        <g className="lk-labels">
          {PROVINCE_LABELS.map((l) => (
            <text key={l.province} className="lk-plabel" x={l.x} y={l.y}>{t[PROVINCE_KEY[l.province]]}</text>
          ))}
        </g>
        <g className="lk-routes">
          <path className="lk-road-case" d={ROUTE_AKKARAIPATTU} />
          <path className="lk-road" d={ROUTE_AKKARAIPATTU} />
          <path className="lk-track" id="lk-track" d={ROUTE_AKKARAIPATTU} />
          {VIA_TOWNS.map((v) => <circle key={v.key} className="lk-via" cx={v.x} cy={v.y} r="8" />)}
          <circle className="lk-start" cx={c.x} cy={c.y} r="14" />
          {[k, a].map((p, i) => (
            <g key={`pin${i}`} className="lk-pin" transform={`translate(${p.x} ${p.y}) scale(1.35)`}>
              <path d="M0 0 C-4 -10 -20 -24 -20 -44 A20 20 0 1 1 20 -44 C20 -24 4 -10 0 0Z" />
              <circle cx="0" cy="-44" r="7.5" />
            </g>
          ))}
          <g className="lk-bus" id="lk-bus" transform={`translate(${c.x} ${c.y})`}>
            <circle className="bg" r="30" />
            <g className="ico" transform="translate(-16.8 -16.8) scale(1.4)">
              <rect x="5" y="3" width="14" height="15" rx="3" />
              <path d="M5 11h14M8 18v2.5M16 18v2.5" />
              <circle cx="8.5" cy="14.5" r=".6" /><circle cx="15.5" cy="14.5" r=".6" />
            </g>
          </g>
        </g>
        <g className="lk-names">
          {VIA_TOWNS.map((v) => <text key={v.key} className="lk-vlabel" x={v.lx} y={v.ly} textAnchor={v.anchor}>{t[v.key]}</text>)}
          <text className="lk-plabel" x={250} y={1180}>{t.p1}</text>
          <text className="lk-plabel" x={880} y={1222}>{t.p5}</text>
          <text className="lk-tlabel" x={176} y={1242}>{t.cColombo}</text>
          <text className="lk-tlabel" x={932} y={1046} textAnchor="end">{t.cKalmunai}</text>
          <text className="lk-tlabel" x={946} y={1136} textAnchor="end">{t.cAkkaraipattu}</text>
        </g>
      </svg>
      <figcaption className="lk-credit">Map: Survey Department of Sri Lanka / OCHA (CC BY-IGO)</figcaption>
    </figure>
  );
}
