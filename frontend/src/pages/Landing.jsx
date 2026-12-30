import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Check,
  FileText,
  MessageSquare,
  Upload,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Zap,
  BrainCircuit,
  FileSearch,
  Menu,
  Quote,
  X,
  Sun,
  Moon,
} from "lucide-react";

/* -----------------------------
   Shared style tokens
----------------------------- */

const primaryButton =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#9F4DFE] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9F4DFE]";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9F4DFE]/50 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9F4DFE] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-[#9F4DFE]/50 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF]";

const card =
  "group relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-500 ease-out hover:-translate-y-2 hover:border-[#9F4DFE]/40 hover:shadow-2xl hover:shadow-[#9F4DFE]/15 dark:border-white/[0.08] dark:bg-white/[0.025] dark:hover:border-[#9F4DFE]/40 dark:hover:bg-white/[0.045]";

const iconButton =
  "grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all duration-300 hover:scale-105 hover:border-[#9F4DFE]/40 hover:text-[#7C2FE0] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70 dark:hover:border-[#9F4DFE]/40 dark:hover:text-[#B87BFF]";

/* -----------------------------
   Global keyframes (injected once)
----------------------------- */

const GLOBAL_STYLES = `
  @keyframes fade-up {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes float-slow {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-10px); }
  }
  @keyframes float-slower {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50%      { transform: translateY(-14px) rotate(1.5deg); }
  }
  @keyframes drift {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33%      { transform: translate(30px, -20px) scale(1.05); }
    66%      { transform: translate(-20px, 20px) scale(0.97); }
  }
  @keyframes pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0.4); }
    70%  { box-shadow: 0 0 0 10px rgba(159, 77, 254, 0); }
    100% { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0); }
  }
  @keyframes gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50%      { opacity: 0.35; }
  }

  .animate-fade-up     { animation: fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .animate-fade-in     { animation: fade-in 0.9s ease both; }
  .animate-float-slow  { animation: float-slow 5s ease-in-out infinite; }
  .animate-float-slower{ animation: float-slower 7s ease-in-out infinite; }
  .animate-drift       { animation: drift 18s ease-in-out infinite; }
  .animate-pulse-ring  { animation: pulse-ring 2.2s ease-out infinite; }
  .animate-blink       { animation: blink 1.6s ease-in-out infinite; }

  .reveal {
    opacity: 0;
    transform: translateY(32px);
    transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: opacity, transform;
  }
  .reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  .text-gradient-violet {
    background: linear-gradient(110deg, #9F4DFE, #B87BFF, #D4B0FF, #9F4DFE);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: gradient-shift 6s ease infinite;
  }

  .nav-link { position: relative; }
  .nav-link::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -4px;
    height: 2px;
    width: 0;
    border-radius: 2px;
    background: #9F4DFE;
    transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .nav-link:hover::after { width: 100%; }

  .card-glow::before {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1px;
    background: linear-gradient(135deg, rgba(159,77,254,0.55), transparent 40%, transparent 60%, rgba(159,77,254,0.35));
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity 0.5s ease;
    pointer-events: none;
  }
  .card-glow:hover::before { opacity: 1; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
    .reveal { opacity: 1; transform: none; }
  }
`;

/* -----------------------------
   Hooks
----------------------------- */

function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const stored = window.localStorage.getItem("docchat-theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem("docchat-theme", theme);
    } catch {
      /* ignore private-mode storage errors */
    }
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { theme, toggle };
}

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* -----------------------------
   Building blocks
----------------------------- */

function Actions({ isAuthenticated, stacked = false }) {
  const wrapper = stacked ? "flex flex-col gap-3 w-full" : "flex flex-wrap gap-3";
  const item = stacked ? "w-full" : "";

  if (isAuthenticated) {
    return (
      <div className={wrapper}>
        <Link to="/chat" className={`${primaryButton} ${item}`}>
          Open DocChat
          <ArrowRight
            size={17}
            className="transition-transform duration-300 group-hover/btn:translate-x-1"
          />
        </Link>
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <Link to="/signup" className={`${primaryButton} ${item}`}>
        Get started free
        <ArrowRight
          size={17}
          className="transition-transform duration-300 group-hover/btn:translate-x-1"
        />
      </Link>
      <Link to="/login" className={`${secondaryButton} ${item}`}>
        Log in
      </Link>
    </div>
  );
}

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-[#9F4DFE] text-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
        <FileText size={20} strokeWidth={2.5} />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Doc<span className="text-[#9F4DFE] dark:text-[#B87BFF]">Chat</span>
      </span>
    </Link>
  );
}

function Question({ children }) {
  return (
    <div className="flex justify-end animate-fade-in">
      <p className="max-w-[90%] rounded-2xl rounded-br-md bg-[#9F4DFE] px-4 py-3 text-xs font-medium leading-relaxed text-white shadow-md shadow-[#9F4DFE]/25 sm:text-sm">
        {children}
      </p>
    </div>
  );
}

/* -----------------------------
   Demo chat mock
----------------------------- */

function DemoChat() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-10 rounded-full bg-[#9F4DFE]/15 blur-[90px] animate-drift" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 transition-shadow duration-500 hover:shadow-[#9F4DFE]/20 dark:border-white/10 dark:bg-[#101713] dark:shadow-black/50 dark:hover:shadow-[#9F4DFE]/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-5 dark:border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-[#9F4DFE]/10 text-[#7C2FE0] dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
              <FileText size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Lease Agreement
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/40">
                lease-agreement.pdf · 12 pages
              </p>
            </div>
          </div>

          <span className="flex items-center gap-1.5 rounded-full border border-[#9F4DFE]/30 bg-[#9F4DFE]/10 px-2.5 py-1.5 text-[10px] font-semibold text-[#7C2FE0] dark:border-[#9F4DFE]/30 dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
            <span className="size-1.5 rounded-full bg-[#9F4DFE] animate-pulse-ring" />
            Indexed
          </span>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-white/30">
            <Sparkles size={12} className="text-[#9F4DFE]" />
            AI document assistant
          </div>

          <Question>
            How much notice do I have to give before moving out?
          </Question>

          <div className="flex gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#9F4DFE]/10 text-[#7C2FE0] dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
              <Sparkles size={16} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs leading-6 text-slate-700 sm:text-sm dark:text-white/85">
                According to your lease, you must provide
                <span className="font-bold text-[#7C2FE0] dark:text-[#B87BFF]">
                  {" "}60 days of written notice
                </span>{" "}
                before the end of your lease term.
              </p>

              <div className="mt-4 rounded-xl border border-[#9F4DFE]/25 bg-[#9F4DFE]/5 p-3.5 transition-colors duration-300 hover:bg-[#9F4DFE]/10 dark:border-[#9F4DFE]/20 dark:bg-[#9F4DFE]/[0.08]">
                <div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-[#7C2FE0] dark:text-[#B87BFF]">
                  <Quote size={13} />
                  SOURCE · PAGE 4
                </div>
                <p className="text-xs leading-6 text-slate-600 dark:text-white/60">
                  "Either party must give written notice no fewer
                  than sixty (60) days before the end of the term..."
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-[#7C2FE0] dark:text-[#B87BFF]">
                  <Check size={12} />
                  Verified against your document
                </div>
              </div>
            </div>
          </div>

          <Question>Does my lease allow pets?</Question>

          <div className="flex gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#9F4DFE]/10 text-[#7C2FE0] dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
              <Sparkles size={16} />
            </div>
            <p className="pt-1 text-xs leading-6 text-slate-600 dark:text-white/65">
              I couldn't find a clause about pets in the uploaded
              document. I don't want to guess!
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 p-4 dark:border-white/[0.07]">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors duration-300 focus-within:border-[#9F4DFE]/50 dark:border-white/10 dark:bg-white/[0.035] dark:focus-within:border-[#9F4DFE]/50">
            <span className="text-xs text-slate-400 dark:text-white/30">
              Ask anything about your document...
            </span>
            <span className="grid size-8 place-items-center rounded-lg bg-[#9F4DFE] text-white transition-transform duration-300 hover:scale-110 active:scale-95">
              <ArrowUp size={17} />
            </span>
          </div>
          <p className="mt-2 text-center text-[9px] text-slate-400 dark:text-white/30">
            Answers grounded in your uploaded documents
          </p>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 animate-float-slow sm:-left-8 sm:p-4 dark:border-white/10 dark:bg-[#17221b] dark:shadow-black/40">
        <div className="grid size-9 place-items-center rounded-lg bg-[#9F4DFE]/10 text-[#7C2FE0] dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
          <ShieldCheck size={19} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            Source verified
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-white/40">
            Page references included
          </p>
        </div>
      </div>

      <div className="absolute -right-2 -top-5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xl shadow-slate-900/10 animate-float-slower sm:-right-6 dark:border-white/10 dark:bg-[#17221b] dark:shadow-black/40">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-[#9F4DFE]" />
          <span className="text-[10px] font-bold text-slate-900 dark:text-white">
            Instant answers
          </span>
        </div>
      </div>
    </div>
  );
}

/* -----------------------------
   Content data
----------------------------- */

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#about", label: "About" },
];

const steps = [
  {
    icon: Upload,
    number: "01",
    title: "Upload your files",
    description:
      "Drop in your PDF, Word or text documents. DocChat reads and indexes your content.",
  },
  {
    icon: MessageSquare,
    number: "02",
    title: "Ask anything",
    description:
      "Ask questions in natural language. No complicated searches or technical knowledge needed.",
  },
  {
    icon: SearchCheck,
    number: "03",
    title: "Verify every answer",
    description:
      "Get relevant answers with source passages and page references you can check yourself.",
  },
];

const features = [
  {
    icon: FileSearch,
    title: "Understand any document",
    description:
      "Extract important information, understand complex clauses, and discover key details in seconds.",
  },
  {
    icon: BrainCircuit,
    title: "Context-aware answers",
    description:
      "Ask follow-up questions naturally. Your conversation stays connected to the document.",
  },
  {
    icon: ShieldCheck,
    title: "Answers you can verify",
    description:
      "See the actual passages behind answers instead of relying on unsupported AI guesses.",
  },
];

/* -----------------------------
   Mobile menu
----------------------------- */

function MobileMenu({ open, onClose, isAuthenticated }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div
      className={`fixed inset-0 z-50 md:hidden ${
        open ? "visible" : "invisible"
      }`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`absolute inset-x-0 top-0 rounded-b-3xl border-b border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10 transition-all duration-300 ease-out dark:border-white/[0.07] dark:bg-[#0c120e] dark:shadow-black/60 ${
          open ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={iconButton}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="mt-6 flex flex-col">
          {navLinks.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={onClose}
              style={{ transitionDelay: open ? `${i * 50 + 100}ms` : "0ms" }}
              className={`flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium text-slate-700 transition-all duration-300 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:text-white/70 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${
                open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              }`}
            >
              {link.label}
              <ChevronRight size={16} className="text-slate-400 dark:text-white/30" />
            </a>
          ))}
        </nav>

        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/[0.07]">
          <Actions isAuthenticated={isAuthenticated} stacked />
        </div>
      </div>
    </div>
  );
}

/* -----------------------------
   Landing
----------------------------- */

function Landing() {
  const isAuthenticated = useSelector(
    (state) => state.auth?.isAuthenticated
  );
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menuOpen]);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900 selection:bg-[#9F4DFE] selection:text-white dark:bg-[#080d0a] dark:text-white">
      <style>{GLOBAL_STYLES}</style>

      {/* NAVBAR */}
      <header className="relative z-20 border-b border-slate-200/70 backdrop-blur-md dark:border-white/[0.06]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex dark:text-white/50">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={iconButton}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="hidden md:flex">
              <Actions isAuthenticated={isAuthenticated} />
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`${iconButton} md:hidden`}
            >
              <Menu size={19} />
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        isAuthenticated={isAuthenticated}
      />

      {/* HERO */}
      <section className="relative px-5 pb-28 pt-20 sm:pt-28 lg:pb-36 lg:pt-32">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[#9F4DFE]/10 blur-[130px] animate-drift dark:bg-[#9F4DFE]/[0.08]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <div
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#9F4DFE]/30 bg-[#9F4DFE]/10 px-4 py-2 text-xs font-semibold text-[#7C2FE0] animate-fade-up dark:border-[#9F4DFE]/30 dark:bg-[#9F4DFE]/10 dark:text-[#B87BFF]"
              style={{ animationDelay: "0.05s" }}
            >
              <Sparkles size={14} className="animate-float-slow" />
              Your documents, now intelligent
              <ChevronRight size={13} />
            </div>

            <h1
              className="text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] text-slate-900 animate-fade-up sm:text-6xl lg:text-[68px] dark:text-white"
              style={{ animationDelay: "0.12s" }}
            >
              Your documents
              <br />
              have answers.
              <br />
              <span className="text-gradient-violet">Just ask.</span>
            </h1>

            <p
              className="mx-auto mt-7 max-w-xl text-base leading-8 text-slate-500 animate-fade-up sm:text-lg lg:mx-0 dark:text-white/50"
              style={{ animationDelay: "0.2s" }}
            >
              Stop digging through endless pages. Upload your
              documents, ask questions in plain English, and get
              accurate answers with page-by-page references.
            </p>

            <div
              className="mt-9 flex justify-center animate-fade-up lg:justify-start"
              style={{ animationDelay: "0.28s" }}
            >
              <Actions isAuthenticated={isAuthenticated} />
            </div>

            <div
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-slate-500 animate-fade-up lg:justify-start dark:text-white/40"
              style={{ animationDelay: "0.36s" }}
            >
              <span className="flex items-center gap-2">
                <Check size={14} className="text-[#9F4DFE]" />
                Easy to use
              </span>
              <span className="flex items-center gap-2">
                <Check size={14} className="text-[#9F4DFE]" />
                Source-backed answers
              </span>
              <span className="flex items-center gap-2">
                <Check size={14} className="text-[#9F4DFE]" />
                Multiple file formats
              </span>
            </div>
          </div>

          <div
            className="px-2 pb-8 pt-5 animate-fade-up sm:px-8 lg:px-0"
            style={{ animationDelay: "0.3s" }}
          >
            <DemoChat />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-slate-200 bg-slate-50 dark:border-white/[0.06] dark:bg-white/[0.015]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-5 px-5 py-7 text-xs font-semibold tracking-wide text-slate-500 sm:text-sm dark:text-white/35">
          <Reveal>
            <span className="flex items-center gap-2 transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]">
              <FileText size={17} /> PDF DOCUMENTS
            </span>
          </Reveal>
          <Reveal delay={80}>
            <span className="flex items-center gap-2 transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]">
              <FileSearch size={17} /> WORD FILES
            </span>
          </Reveal>
          <Reveal delay={160}>
            <span className="flex items-center gap-2 transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]">
              <MessageSquare size={17} /> NATURAL LANGUAGE
            </span>
          </Reveal>
          <Reveal delay={240}>
            <span className="flex items-center gap-2 transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]">
              <ShieldCheck size={17} /> CITED ANSWERS
            </span>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-5 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#9F4DFE]">
                SIMPLE BY DESIGN
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Three steps.
                <span className="text-slate-400 dark:text-white/40">
                  {" "}
                  Endless clarity.
                </span>
              </h2>
              <p className="mt-5 leading-7 text-slate-500 dark:text-white/45">
                Everything you need to turn complicated documents
                into information you can actually use.
              </p>
            </div>
          </Reveal>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title, description }, i) => (
              <Reveal key={number} delay={i * 120}>
                <div className={`${card} card-glow h-full`}>
                  <div className="flex items-center justify-between">
                    <div className="grid size-12 place-items-center rounded-xl border border-[#9F4DFE]/30 bg-[#9F4DFE]/10 text-[#7C2FE0] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 dark:border-[#9F4DFE]/25 dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
                      <Icon size={21} />
                    </div>
                    <span className="text-4xl font-extrabold tracking-tight text-slate-200 transition-colors duration-500 group-hover:text-[#9F4DFE]/30 dark:text-white/[0.07] dark:group-hover:text-[#9F4DFE]/40">
                      {number}
                    </span>
                  </div>

                  <h3 className="mt-8 text-lg font-bold text-slate-900 dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-white/45">
                    {description}
                  </p>
                  <div className="mt-7 h-px w-10 bg-[#9F4DFE]/60 transition-all duration-500 group-hover:w-20 dark:bg-[#9F4DFE]/50" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="border-y border-slate-200 bg-slate-50 px-5 py-24 lg:py-32 dark:border-white/[0.06] dark:bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="grid items-end gap-6 md:grid-cols-2">
              <div>
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#9F4DFE]">
                  BUILT FOR PRODUCTIVITY
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                  More than a file reader.
                  <br />
                  <span className="text-gradient-violet">
                    Your AI workspace.
                  </span>
                </h2>
              </div>
              <p className="max-w-lg leading-7 text-slate-500 md:justify-self-end dark:text-white/45">
                Whether you're working with contracts, research papers,
                reports or resumes, get to the information that matters.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }, i) => (
              <Reveal key={title} delay={i * 120}>
                <div className={`${card} card-glow h-full`}>
                  <div className="mb-7 grid size-12 place-items-center rounded-xl bg-[#9F4DFE]/10 text-[#7C2FE0] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-white/45">
                    {description}
                  </p>
                  <div className="mt-7 flex items-center gap-2 text-xs font-bold text-[#7C2FE0] dark:text-[#B87BFF]">
                    Explore feature
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section id="about" className="px-5 py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#9F4DFE]/10 sm:p-10 dark:border-white/10 dark:bg-[#101a13]">
              <div className="absolute -right-20 -top-20 size-60 rounded-full bg-[#9F4DFE]/15 blur-3xl animate-drift dark:bg-[#9F4DFE]/10" />
              <div className="relative">
                <div className="mb-8 grid size-12 place-items-center rounded-xl bg-[#9F4DFE]/10 text-[#7C2FE0] transition-transform duration-500 hover:scale-110 dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
                  <FileText size={23} />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#9F4DFE]">
                  DOCUMENT INTELLIGENCE
                </p>
                <h3 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  Understand every detail of your documents.
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-white/45">
                  Summaries, definitions, dates, important clauses
                  and key information. Ask questions and find the
                  answers without manually reading every page.
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  {["Contracts", "Research", "Reports", "PDFs"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9F4DFE]/40 hover:text-[#7C2FE0] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60 dark:hover:border-[#9F4DFE]/40 dark:hover:text-[#B87BFF]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#9F4DFE]/10 sm:p-10 dark:border-white/10 dark:bg-[#101a13]">
              <div className="absolute -right-20 -top-20 size-60 rounded-full bg-[#9F4DFE]/15 blur-3xl animate-drift dark:bg-[#9F4DFE]/10" />
              <div className="relative">
                <div className="mb-8 grid size-12 place-items-center rounded-xl bg-[#9F4DFE]/10 text-[#7C2FE0] transition-transform duration-500 hover:scale-110 dark:bg-[#9F4DFE]/15 dark:text-[#B87BFF]">
                  <BrainCircuit size={23} />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#9F4DFE]">
                  SMART RESUME ANALYSIS
                </p>
                <h3 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  Make your resume work harder.
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-white/45">
                  Compare your resume with a job description.
                  Identify matching skills, discover missing
                  keywords and improve your bullet points.
                </p>

                <div className="mt-8 space-y-3">
                  {[
                    { name: "React", matched: true },
                    { name: "Node.js", matched: true },
                    { name: "Docker", matched: false },
                  ].map(({ name, matched }) => (
                    <div
                      key={name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 transition-all duration-300 hover:border-[#9F4DFE]/40 hover:shadow-sm dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:border-[#9F4DFE]/40"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-white/70">
                        {name}
                      </span>
                      <span
                        className={`flex items-center gap-1.5 text-[10px] font-bold ${
                          matched
                            ? "text-[#7C2FE0] dark:text-[#B87BFF]"
                            : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {matched ? <Check size={13} /> : <ChevronRight size={13} />}
                        {matched ? "MATCHED" : "MISSING"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24 lg:pb-32">
        <Reveal>
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#9F4DFE]/25 bg-[#9F4DFE]/[0.06] px-6 py-16 text-center sm:px-12 sm:py-20 dark:border-[#9F4DFE]/25 dark:bg-[#9F4DFE]/[0.08]">
            <div className="pointer-events-none absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9F4DFE]/20 blur-[100px] animate-drift dark:bg-[#9F4DFE]/10" />

            <div className="relative">
              <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-[#9F4DFE]/30 bg-white text-[#7C2FE0] animate-float-slow dark:border-[#9F4DFE]/25 dark:bg-[#9F4DFE]/10 dark:text-[#B87BFF]">
                <Sparkles size={25} />
              </div>
              <h2 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Your next answer is already in your documents.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-white/50">
                Stop searching manually. Start asking smarter
                questions and get more out of every document.
              </p>
              <div className="mt-9 flex justify-center">
                <Actions isAuthenticated={isAuthenticated} />
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 px-5 py-8 dark:border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <Logo />
          <p className="text-xs text-slate-500 dark:text-white/35">
            © {new Date().getFullYear()} DocChat. Built for smarter work.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-500 dark:text-white/40">
            <a
              href="#features"
              className="nav-link transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="nav-link transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]"
            >
              How it works
            </a>
            {isAuthenticated ? (
              <Link
                to="/chat"
                className="nav-link transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]"
              >
                Open DocChat
              </Link>
            ) : (
              <Link
                to="/login"
                className="nav-link transition-colors duration-300 hover:text-[#7C2FE0] dark:hover:text-[#B87BFF]"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}

export default Landing;