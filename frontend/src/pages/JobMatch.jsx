import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Loader2, Target, Copy, Check } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const MIN_CHARS = 50;

/* -----------------------------
   Style tokens
----------------------------- */

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE]";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none transition-colors duration-200 focus:border-[#9F4DFE] focus:ring-4 focus:ring-[#9F4DFE]/15 dark:border-white/20 dark:bg-black";

const card =
  "rounded-2xl border border-gray-200 bg-white p-5 transition-colors duration-300 dark:border-white/10 dark:bg-neutral-950 md:p-6";

const importanceClass = {
  high: "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  low: "border-gray-400/40 bg-gray-500/10 text-gray-600 dark:text-white/70",
};

/* -----------------------------
   Keyframes (injected once)
----------------------------- */

const STYLES = `
  @keyframes jm-fade-up {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes jm-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes jm-pop {
    0%   { transform: scale(0.9); opacity: 0; }
    60%  { transform: scale(1.03); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes jm-ring {
    from { stroke-dashoffset: var(--jm-from); }
    to   { stroke-dashoffset: var(--jm-to); }
  }
  @keyframes jm-pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0.4); }
    70%  { box-shadow: 0 0 0 10px rgba(159, 77, 254, 0); }
    100% { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0); }
  }
  @keyframes jm-float {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-6px); }
  }
  @keyframes jm-gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }

  .jm-fade-up  { animation: jm-fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .jm-fade-in  { animation: jm-fade-in 0.7s ease both; }
  .jm-pop      { animation: jm-pop 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .jm-float    { animation: jm-float 4s ease-in-out infinite; }
  .jm-pulse-ring { animation: jm-pulse-ring 2.2s ease-out infinite; }

  .jm-ring {
    animation: jm-ring 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .jm-gradient-text {
    background: linear-gradient(110deg, #9F4DFE, #B87BFF, #D4B0FF, #9F4DFE);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: jm-gradient-shift 6s ease infinite;
  }

  .jm-reveal {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: opacity, transform;
  }
  .jm-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
    .jm-reveal { opacity: 1; transform: none; }
  }
`;

/* -----------------------------
   Reveal hook + wrapper
----------------------------- */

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
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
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
      className={`jm-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* -----------------------------
   Score ring (animated)
----------------------------- */

function ScoreRing({ score }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative h-28 w-28 shrink-0 jm-pop">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-gray-200 dark:stroke-white/10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-[#9F4DFE] jm-ring"
          style={{
            "--jm-from": circumference,
            "--jm-to": offset,
            filter: "drop-shadow(0 0 6px rgba(159,77,254,0.45))",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold jm-gradient-text">{score}</span>
        <span className="text-xs text-gray-500 dark:text-white/60">out of 100</span>
      </div>
    </div>
  );
}

/* -----------------------------
   Section wrapper
----------------------------- */

function Section({ title, children, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <section
        className={`mt-4 ${card} transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#9F4DFE]/10`}
      >
        <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
          <span className="inline-block size-1.5 rounded-full bg-[#9F4DFE] jm-pulse-ring" />
          {title}
        </h3>
        {children}
      </section>
    </Reveal>
  );
}

/* -----------------------------
   Main component
----------------------------- */

function JobMatch() {
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [documentId, setDocumentId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const resultRef = useRef(null);

  useEffect(() => {
    axiosClient
      .get("/document")
      .then(({ data }) => {
        const ready = data.documents.filter((d) => d.status === "ready");
        setDocuments(ready);
        if (ready.length > 0) setDocumentId(ready[0]._id);
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoadingDocs(false));
  }, []);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  const charsLeft = MIN_CHARS - jobDescription.trim().length;
  const canSubmit = documentId && jobDescription.trim().length >= MIN_CHARS && !loading;

  const handleCompare = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await axiosClient.post(`/job-match/${documentId}`, { jobDescription });
      setResult(data.result);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black selection:bg-[#9F4DFE] selection:text-white dark:bg-black dark:text-white">
      <style>{STYLES}</style>

      {/* Ambient violet glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-0 mx-auto h-[420px] w-[720px] max-w-full rounded-full bg-[#9F4DFE]/10 blur-[120px] dark:bg-[#9F4DFE]/[0.08]" />

      <div className="relative mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 jm-fade-up">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#9F4DFE] text-white shadow-lg shadow-[#9F4DFE]/30 jm-float">
            <Target size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              Job <span className="jm-gradient-text">match</span>
            </h1>
            <p className="text-gray-600 dark:text-white/70">
              Compare a document, usually your resume, with a job description.
            </p>
          </div>
        </div>

        {loadingDocs ? (
          <p
            role="status"
            className="mt-8 flex items-center gap-2 text-sm text-gray-600 jm-fade-in dark:text-white/70"
          >
            <Loader2 size={16} className="animate-spin text-[#9F4DFE]" />
            Loading your documents...
          </p>
        ) : loadFailed ? (
          <p
            role="alert"
            className="mt-8 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 jm-fade-in dark:text-red-400"
          >
            Could not load your documents. Refresh the page to try again.
          </p>
        ) : documents.length === 0 ? (
          <Reveal>
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 p-8 text-center transition-colors duration-300 hover:border-[#9F4DFE]/50 dark:border-white/20">
              <p>You have no documents ready yet.</p>
              <Link
                to="/chat"
                className="mt-2 inline-block font-semibold text-[#7C2FE0] hover:underline dark:text-[#B87BFF]"
              >
                Upload your resume in Chat
              </Link>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <div className={`mt-6 space-y-4 ${card}`}>
              <div>
                <label htmlFor="doc" className="mb-1.5 block text-sm font-semibold">
                  Document
                </label>
                <select
                  id="doc"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  className={fieldClass}
                >
                  {documents.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.filename}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="jd" className="mb-1.5 block text-sm font-semibold">
                  Job description
                </label>
                <textarea
                  id="jd"
                  rows={9}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description here"
                  aria-describedby="jd-hint"
                  className={fieldClass}
                />
                <p id="jd-hint" className="mt-1 text-xs text-gray-500 dark:text-white/50">
                  {charsLeft > 0
                    ? `Add at least ${charsLeft} more characters.`
                    : "Ready to compare."}
                </p>
              </div>

              <button
                onClick={handleCompare}
                disabled={!canSubmit}
                className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#9F4DFE] px-5 py-3 font-semibold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto ${focusRing}`}
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? "Comparing..." : "Compare with job"}
              </button>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-600 jm-fade-in dark:text-red-400"
                >
                  {error}
                </p>
              )}
            </div>
          </Reveal>
        )}

        {result && (
          <div ref={resultRef} className="mt-8 scroll-mt-20">
            {/* Score hero */}
            <Reveal>
              <div className="flex flex-col items-center gap-6 rounded-2xl border border-[#9F4DFE]/30 bg-[#9F4DFE]/[0.07] p-6 text-center transition-shadow duration-500 hover:shadow-xl hover:shadow-[#9F4DFE]/10 sm:flex-row sm:text-left">
                <ScoreRing score={result.matchScore} />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold">Estimated match</p>
                  <p className="mt-1 text-gray-700 dark:text-white/80">{result.summary}</p>
                  <p className="mt-2 text-xs text-gray-500 dark:text-white/50">
                    An estimate based on keyword and skill overlap. Real ATS systems score differently.
                  </p>
                </div>
              </div>
            </Reveal>

            {result.matchedKeywords.length > 0 && (
              <Section title="Keywords you already cover" delay={80}>
                <div className="flex flex-wrap gap-2">
                  {result.matchedKeywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-full border border-[#9F4DFE]/40 bg-[#9F4DFE]/10 px-3 py-1 text-sm text-[#7C2FE0] transition-transform duration-200 hover:-translate-y-0.5 dark:text-[#B87BFF]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {result.missingKeywords.length > 0 && (
              <Section title="Missing keywords" delay={140}>
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords.map((k) => (
                    <span
                      key={k.keyword}
                      className={`rounded-full border px-3 py-1 text-sm transition-transform duration-200 hover:-translate-y-0.5 ${importanceClass[k.importance]}`}
                    >
                      {k.keyword} · {k.importance}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-white/50">
                  Add a keyword only if it is true for you and you can talk about it in an interview.
                </p>
              </Section>
            )}

            {result.strengths.length > 0 && (
              <Section title="Strengths" delay={200}>
                <ul className="ml-5 list-disc space-y-1">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Section>
            )}

            {result.improvements.length > 0 && (
              <Section title="What to improve" delay={260}>
                <ul className="space-y-3">
                  {result.improvements.map((item, i) => (
                    <li
                      key={i}
                      className="border-l-2 border-[#9F4DFE] pl-3 transition-colors duration-200 hover:border-[#B87BFF]"
                    >
                      <p className="font-semibold">{item.section}</p>
                      <p className="text-gray-700 dark:text-white/80">{item.suggestion}</p>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {result.bulletRewrites.length > 0 && (
              <Section title="Suggested rewrites" delay={320}>
                <div className="space-y-4">
                  {result.bulletRewrites.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm transition-all duration-300 hover:border-[#9F4DFE]/40 hover:shadow-sm dark:border-white/10 dark:bg-white/5"
                    >
                      <p className="text-gray-500 line-through dark:text-white/50">
                        {item.original}
                      </p>
                      <p className="mt-2">{item.suggested}</p>
                      <button
                        type="button"
                        onClick={() => copyText(item.suggested, i)}
                        className={`mt-3 flex items-center gap-1 rounded-lg border border-[#9F4DFE]/40 px-3 py-1.5 text-xs font-medium text-[#7C2FE0] transition-colors duration-200 hover:bg-[#9F4DFE]/10 dark:text-[#B87BFF] ${focusRing}`}
                      >
                        {copiedIndex === i ? <Check size={14} /> : <Copy size={14} />}
                        {copiedIndex === i ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-white/50">
                  Replace any [X] placeholder with a real number from your work.
                </p>
              </Section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default JobMatch;