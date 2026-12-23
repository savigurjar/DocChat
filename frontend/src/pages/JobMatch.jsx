import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Loader2, Target, Copy, Check } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const MIN_CHARS = 50;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 dark:border-white/20 dark:bg-black";

const card = "rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950 md:p-6";

const importanceClass = {
  high: "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  low: "border-gray-400/40 bg-gray-500/10 text-gray-600 dark:text-white/70",
};

function ScoreRing({ score }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="8" className="stroke-gray-200 dark:stroke-white/10" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold">{score}</span>
        <span className="text-xs text-gray-500 dark:text-white/60">out of 100</span>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className={`mt-4 ${card}`}>
      <h3 className="mb-3 text-lg font-extrabold">{title}</h3>
      {children}
    </section>
  );
}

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
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-500 text-black shadow-lg shadow-emerald-500/25">
            <Target size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Job match</h1>
            <p className="text-gray-600 dark:text-white/70">
              Compare a document, usually your resume, with a job description.
            </p>
          </div>
        </div>

        {loadingDocs ? (
          <p role="status" className="mt-8 flex items-center gap-2 text-sm text-gray-600 dark:text-white/70">
            <Loader2 size={16} className="animate-spin text-emerald-500" /> Loading your documents...
          </p>
        ) : loadFailed ? (
          <p role="alert" className="mt-8 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            Could not load your documents. Refresh the page to try again.
          </p>
        ) : documents.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 p-8 text-center dark:border-white/20">
            <p>You have no documents ready yet.</p>
            <Link to="/chat" className="mt-2 inline-block font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
              Upload your resume in Chat
            </Link>
          </div>
        ) : (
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
                {charsLeft > 0 ? `Add at least ${charsLeft} more characters.` : "Ready to compare."}
              </p>
            </div>

            <button
              onClick={handleCompare}
              disabled={!canSubmit}
              className={`flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60 sm:w-auto ${focusRing}`}
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? "Comparing..." : "Compare with job"}
            </button>

            {error && (
              <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
        )}

        {result && (
          <div ref={resultRef} className="mt-8 scroll-mt-20">
            <div className="flex flex-col items-center gap-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center sm:flex-row sm:text-left">
              <ScoreRing score={result.matchScore} />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold">Estimated match</p>
                <p className="mt-1 text-gray-700 dark:text-white/80">{result.summary}</p>
                <p className="mt-2 text-xs text-gray-500 dark:text-white/50">
                  An estimate based on keyword and skill overlap. Real ATS systems score differently.
                </p>
              </div>
            </div>

            {result.matchedKeywords.length > 0 && (
              <Section title="Keywords you already cover">
                <div className="flex flex-wrap gap-2">
                  {result.matchedKeywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-700 dark:text-emerald-400"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {result.missingKeywords.length > 0 && (
              <Section title="Missing keywords">
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords.map((k) => (
                    <span key={k.keyword} className={`rounded-full border px-3 py-1 text-sm ${importanceClass[k.importance]}`}>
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
              <Section title="Strengths">
                <ul className="ml-5 list-disc space-y-1">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Section>
            )}

            {result.improvements.length > 0 && (
              <Section title="What to improve">
                <ul className="space-y-3">
                  {result.improvements.map((item, i) => (
                    <li key={i} className="border-l-2 border-emerald-500 pl-3">
                      <p className="font-semibold">{item.section}</p>
                      <p className="text-gray-700 dark:text-white/80">{item.suggestion}</p>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {result.bulletRewrites.length > 0 && (
              <Section title="Suggested rewrites">
                <div className="space-y-4">
                  {result.bulletRewrites.map((item, i) => (
                    <div key={i} className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm dark:border-white/10 dark:bg-white/5">
                      <p className="text-gray-500 line-through dark:text-white/50">{item.original}</p>
                      <p className="mt-2">{item.suggested}</p>
                      <button
                        type="button"
                        onClick={() => copyText(item.suggested, i)}
                        className={`mt-3 flex items-center gap-1 rounded-lg border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300 ${focusRing}`}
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