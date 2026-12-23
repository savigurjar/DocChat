import { useState, useEffect } from "react";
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
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-black shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30 dark:hover:bg-white/[0.08]";

const card =
  "group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-500/5 dark:border-white/[0.08] dark:bg-white/[0.025] dark:hover:border-emerald-400/30 dark:hover:bg-white/[0.045]";

const iconButton =
  "grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70 dark:hover:border-white/30 dark:hover:text-white";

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
          Open DocChat <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <Link to="/signup" className={`${primaryButton} ${item}`}>
        Get started free <ArrowRight size={17} />
      </Link>
      <Link to="/login" className={`${secondaryButton} ${item}`}>
        Log in
      </Link>
    </div>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-emerald-400 text-black">
        <FileText size={20} strokeWidth={2.5} />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Doc<span className="text-emerald-600 dark:text-emerald-400">Chat</span>
      </span>
    </Link>
  );
}

function Question({ children }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[90%] rounded-2xl rounded-br-md bg-emerald-400 px-4 py-3 text-xs font-medium leading-relaxed text-black sm:text-sm">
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
      <div className="absolute -inset-10 rounded-full bg-emerald-500/10 blur-[90px]" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#101713] dark:shadow-black/50">
        {/* Window header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-5 dark:border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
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

          <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            Indexed
          </span>
        </div>

        {/* Chat content */}
        <div className="space-y-5 p-4 sm:p-6">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-white/30">
            <Sparkles size={12} className="text-emerald-600 dark:text-emerald-400" />
            AI document assistant
          </div>

          <Question>
            How much notice do I have to give before moving out?
          </Question>

          <div className="flex gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
              <Sparkles size={16} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs leading-6 text-slate-700 sm:text-sm dark:text-white/85">
                According to your lease, you must provide
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {" "}60 days of written notice
                </span>{" "}
                before the end of your lease term.
              </p>

              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-400/20 dark:bg-emerald-400/[0.06]">
                <div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  <Quote size={13} />
                  SOURCE · PAGE 4
                </div>
                <p className="text-xs leading-6 text-slate-600 dark:text-white/60">
                  "Either party must give written notice no fewer
                  than sixty (60) days before the end of the term..."
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Check size={12} />
                  Verified against your document
                </div>
              </div>
            </div>
          </div>

          <Question>Does my lease allow pets?</Question>

          <div className="flex gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
              <Sparkles size={16} />
            </div>
            <p className="pt-1 text-xs leading-6 text-slate-600 dark:text-white/65">
              I couldn't find a clause about pets in the uploaded
              document. I don't want to guess!
            </p>
          </div>
        </div>

        {/* Input preview */}
        <div className="border-t border-slate-200 p-4 dark:border-white/[0.07]">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/[0.035]">
            <span className="text-xs text-slate-400 dark:text-white/30">
              Ask anything about your document...
            </span>
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-400 text-black">
              <ArrowUp size={17} />
            </span>
          </div>
          <p className="mt-2 text-center text-[9px] text-slate-400 dark:text-white/30">
            Answers grounded in your uploaded documents
          </p>
        </div>
      </div>

      {/* Floating status card */}
      <div className="absolute -bottom-7 -left-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 sm:-left-8 sm:p-4 dark:border-white/10 dark:bg-[#17221b] dark:shadow-black/40">
        <div className="grid size-9 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400">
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

      <div className="absolute -right-2 -top-5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xl shadow-slate-900/10 sm:-right-6 dark:border-white/10 dark:bg-[#17221b] dark:shadow-black/40">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-emerald-600 dark:text-emerald-400" />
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
  // Escape to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Lock body scroll while open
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
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`absolute inset-x-0 top-0 rounded-b-3xl border-b border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10 transition-transform duration-300 ease-out dark:border-white/[0.07] dark:bg-[#0c120e] dark:shadow-black/60 ${
          open ? "translate-y-0" : "-translate-y-full"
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
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium text-slate-700 transition hover:bg-slate-50 hover:text-emerald-700 dark:text-white/70 dark:hover:bg-white/[0.04] dark:hover:text-emerald-400"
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

  // Close menu if we cross into desktop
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
    <main className="min-h-screen overflow-hidden bg-white text-slate-900 selection:bg-emerald-400 selection:text-black dark:bg-[#080d0a] dark:text-white">
      {/* NAVBAR */}
      <header className="relative z-20 border-b border-slate-200/70 dark:border-white/[0.06]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex dark:text-white/50">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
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

            {/* Desktop auth actions */}
            <div className="hidden md:flex">
              <Actions isAuthenticated={isAuthenticated} />
            </div>

            {/* Mobile menu trigger */}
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
        <div className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/[0.09] blur-[130px] dark:bg-emerald-500/[0.07]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/[0.07] dark:text-emerald-400">
              <Sparkles size={14} />
              Your documents, now intelligent
              <ChevronRight size={13} />
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] text-slate-900 sm:text-6xl lg:text-[68px] dark:text-white">
              Your documents
              <br />
              have answers.
              <br />
              <span className="text-emerald-600 dark:text-emerald-400">
                Just ask.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-slate-500 sm:text-lg lg:mx-0 dark:text-white/50">
              Stop digging through endless pages. Upload your
              documents, ask questions in plain English, and get
              accurate answers with page-by-page references.
            </p>

            <div className="mt-9 flex justify-center lg:justify-start">
              <Actions isAuthenticated={isAuthenticated} />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-slate-500 lg:justify-start dark:text-white/40">
              <span className="flex items-center gap-2">
                <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                Easy to use
              </span>
              <span className="flex items-center gap-2">
                <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                Source-backed answers
              </span>
              <span className="flex items-center gap-2">
                <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                Multiple file formats
              </span>
            </div>
          </div>

          <div className="px-2 pb-8 pt-5 sm:px-8 lg:px-0">
            <DemoChat />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-slate-200 bg-slate-50 dark:border-white/[0.06] dark:bg-white/[0.015]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-5 px-5 py-7 text-xs font-semibold tracking-wide text-slate-500 sm:text-sm dark:text-white/35">
          <span className="flex items-center gap-2">
            <FileText size={17} /> PDF DOCUMENTS
          </span>
          <span className="flex items-center gap-2">
            <FileSearch size={17} /> WORD FILES
          </span>
          <span className="flex items-center gap-2">
            <MessageSquare size={17} /> NATURAL LANGUAGE
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={17} /> CITED ANSWERS
          </span>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-5 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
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

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title, description }) => (
              <div key={number} className={card}>
                <div className="flex items-center justify-between">
                  <div className="grid size-12 place-items-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/15 dark:bg-emerald-400/[0.08] dark:text-emerald-400">
                    <Icon size={21} />
                  </div>
                  <span className="text-4xl font-extrabold tracking-tight text-slate-200 dark:text-white/[0.07]">
                    {number}
                  </span>
                </div>

                <h3 className="mt-8 text-lg font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-white/45">
                  {description}
                </p>
                <div className="mt-7 h-px w-10 bg-emerald-500/60 transition-all duration-300 group-hover:w-20 dark:bg-emerald-400/50" />
              </div>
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
          <div className="grid items-end gap-6 md:grid-cols-2">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                BUILT FOR PRODUCTIVITY
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                More than a file reader.
                <br />
                <span className="text-emerald-600 dark:text-emerald-400">
                  Your AI workspace.
                </span>
              </h2>
            </div>
            <p className="max-w-lg leading-7 text-slate-500 md:justify-self-end dark:text-white/45">
              Whether you're working with contracts, research papers,
              reports or resumes, get to the information that matters.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className={card}>
                <div className="mb-7 grid size-12 place-items-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110 dark:bg-emerald-400/10 dark:text-emerald-400">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-white/45">
                  {description}
                </p>
                <div className="mt-7 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Explore feature
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section id="about" className="px-5 py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10 dark:border-white/10 dark:bg-[#101a13]">
            <div className="absolute -right-20 -top-20 size-60 rounded-full bg-emerald-400/[0.12] blur-3xl dark:bg-emerald-400/[0.07]" />
            <div className="relative">
              <div className="mb-8 grid size-12 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
                <FileText size={23} />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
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
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10 dark:border-white/10 dark:bg-[#101a13]">
            <div className="absolute -right-20 -top-20 size-60 rounded-full bg-emerald-400/[0.12] blur-3xl dark:bg-emerald-400/[0.07]" />
            <div className="relative">
              <div className="mb-8 grid size-12 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400">
                <BrainCircuit size={23} />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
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
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.03]"
                  >
                    <span className="text-xs font-semibold text-slate-700 dark:text-white/70">
                      {name}
                    </span>
                    <span
                      className={`flex items-center gap-1.5 text-[10px] font-bold ${
                        matched
                          ? "text-emerald-600 dark:text-emerald-400"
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
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24 lg:pb-32">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-emerald-200 bg-emerald-50 px-6 py-16 text-center sm:px-12 sm:py-20 dark:border-emerald-400/20 dark:bg-[#102016]">
          <div className="pointer-events-none absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/[0.15] blur-[100px] dark:bg-emerald-400/[0.08]" />

          <div className="relative">
            <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-emerald-200 bg-white text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-400">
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
              className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              How it works
            </a>
            {isAuthenticated ? (
              <Link
                to="/chat"
                className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                Open DocChat
              </Link>
            ) : (
              <Link
                to="/login"
                className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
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