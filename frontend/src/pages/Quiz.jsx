import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { GraduationCap, Loader2, Check, X, ArrowRight, RotateCcw } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE]";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none transition-colors duration-200 focus:border-[#9F4DFE] focus:ring-4 focus:ring-[#9F4DFE]/15 dark:border-white/20 dark:bg-black";

const card =
  "rounded-2xl border border-gray-200 bg-white p-5 transition-colors duration-300 dark:border-white/10 dark:bg-neutral-950 md:p-6";

const LETTERS = ["A", "B", "C", "D"];

function optionClass(state) {
  const base = `flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 ${focusRing}`;
  if (state === "correct") return `${base} border-[#9F4DFE] bg-[#9F4DFE]/10 shadow-md shadow-[#9F4DFE]/15`;
  if (state === "wrong") return `${base} border-red-500 bg-red-500/10`;
  if (state === "dim") return `${base} border-gray-200 opacity-60 dark:border-white/10`;
  return `${base} border-gray-300 hover:-translate-y-0.5 hover:border-[#9F4DFE] hover:bg-[#9F4DFE]/5 hover:shadow-sm dark:border-white/20`;
}

/* -----------------------------
   Keyframes (injected once)
----------------------------- */

const STYLES = `
  @keyframes q-fade-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes q-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes q-pop {
    0%   { transform: scale(0.92); opacity: 0; }
    60%  { transform: scale(1.02); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes q-pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0.4); }
    70%  { box-shadow: 0 0 0 10px rgba(159, 77, 254, 0); }
    100% { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0); }
  }
  @keyframes q-float {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-5px); }
  }
  @keyframes q-gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes q-shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }

  .q-fade-up  { animation: q-fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .q-fade-in  { animation: q-fade-in 0.5s ease both; }
  .q-pop      { animation: q-pop 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .q-float    { animation: q-float 4s ease-in-out infinite; }
  .q-pulse-ring { animation: q-pulse-ring 2.2s ease-out infinite; }

  .q-gradient-text {
    background: linear-gradient(110deg, #9F4DFE, #B87BFF, #D4B0FF, #9F4DFE);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: q-gradient-shift 6s ease infinite;
  }

  .q-progress-fill {
    background: linear-gradient(90deg, #9F4DFE, #B87BFF, #9F4DFE);
    background-size: 200% 100%;
    animation: q-shimmer 2.4s linear infinite;
  }

  .q-reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: opacity, transform;
  }
  .q-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
    .q-reveal { opacity: 1; transform: none; }
  }
`;

/* -----------------------------
   Reveal hook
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
      { threshold: 0.1 }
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
      className={`q-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* -----------------------------
   Main component
----------------------------- */

function Quiz() {
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [documentId, setDocumentId] = useState("");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState([]);
  const [finished, setFinished] = useState(false);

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

  const playing = questions.length > 0 && !finished;
  const q = questions[current];
  const answered = picked[current] !== null && picked[current] !== undefined;
  const score = questions.filter((item, i) => picked[i] === item.answerIndex).length;

  const startQuiz = (list) => {
    setQuestions(list);
    setPicked(list.map(() => null));
    setCurrent(0);
    setFinished(false);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");

    try {
      const { data } = await axiosClient.post(`/quiz/${documentId}`, { count, difficulty });
      startQuiz(data.questions);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const choose = (index) => {
    if (answered) return;
    setPicked((prev) => prev.map((value, i) => (i === current ? index : value)));
  };

  const next = () => {
    if (current + 1 >= questions.length) setFinished(true);
    else setCurrent(current + 1);
  };

  const newQuiz = () => {
    setQuestions([]);
    setPicked([]);
    setFinished(false);
    setCurrent(0);
  };

  const optionState = (i) => {
    if (!answered) return "idle";
    if (i === q.answerIndex) return "correct";
    if (i === picked[current]) return "wrong";
    return "dim";
  };

  const percent = questions.length ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black selection:bg-[#9F4DFE] selection:text-white dark:bg-black dark:text-white">
      <style>{STYLES}</style>

      {/* Ambient violet glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-0 mx-auto h-[380px] w-[720px] max-w-full rounded-full bg-[#9F4DFE]/10 blur-[120px] dark:bg-[#9F4DFE]/[0.08]" />

      <div className="relative mx-auto max-w-3xl px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 q-fade-up">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#9F4DFE] text-white shadow-lg shadow-[#9F4DFE]/30 q-float">
            <GraduationCap size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              <span className="q-gradient-text">Quiz</span>
            </h1>
            <p className="text-gray-600 dark:text-white/70">
              Turn a document into a practice quiz.
            </p>
          </div>
        </div>

        {loadingDocs ? (
          <p
            role="status"
            className="mt-8 flex items-center gap-2 text-sm text-gray-600 q-fade-in dark:text-white/70"
          >
            <Loader2 size={16} className="animate-spin text-[#9F4DFE]" />
            Loading your documents...
          </p>
        ) : loadFailed ? (
          <p
            role="alert"
            className="mt-8 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 q-fade-in dark:text-red-400"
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
                Upload a document in Chat
              </Link>
            </div>
          </Reveal>
        ) : questions.length === 0 ? (
          /* Setup */
          <Reveal>
            <div className={`mt-6 space-y-4 ${card}`}>
              <div>
                <label htmlFor="quiz-doc" className="mb-1.5 block text-sm font-semibold">
                  Document
                </label>
                <select
                  id="quiz-doc"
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quiz-count" className="mb-1.5 block text-sm font-semibold">
                    Questions
                  </label>
                  <select
                    id="quiz-count"
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className={fieldClass}
                  >
                    {[5, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="quiz-level" className="mb-1.5 block text-sm font-semibold">
                    Difficulty
                  </label>
                  <select
                    id="quiz-level"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className={fieldClass}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={!documentId || generating}
                className={`group flex items-center gap-2 rounded-xl bg-[#9F4DFE] px-5 py-2.5 font-semibold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${focusRing}`}
              >
                {generating && <Loader2 size={18} className="animate-spin" />}
                {generating ? "Writing your quiz..." : "Start quiz"}
              </button>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 q-fade-in dark:text-red-400"
                >
                  {error}
                </p>
              )}
            </div>
          </Reveal>
        ) : playing ? (
          /* Question */
          <div key={current} className={`mt-6 q-fade-up ${card}`}>
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-white/70">
              <span>
                Question {current + 1} of {questions.length}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#9F4DFE] q-pulse-ring" />
                Score: {score}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
              <div
                className="q-progress-fill h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${((current + (answered ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>

            <h2 className="mt-5 text-lg font-bold leading-snug">{q.question}</h2>

            <div className="mt-4 space-y-2">
              {q.options.map((option, i) => {
                const state = optionState(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => choose(i)}
                    aria-disabled={answered}
                    style={{ animationDelay: `${i * 70}ms` }}
                    className={`q-fade-up ${optionClass(state)}`}
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border border-current text-xs font-bold">
                      {state === "correct" ? (
                        <Check size={14} />
                      ) : state === "wrong" ? (
                        <X size={14} />
                      ) : (
                        LETTERS[i]
                      )}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-gray-200 p-4 text-sm q-fade-up dark:border-white/10"
              >
                <p className="font-bold">
                  {picked[current] === q.answerIndex ? "Correct" : "Not quite"}
                </p>
                {q.explanation && (
                  <p className="mt-1 text-gray-700 dark:text-white/80">{q.explanation}</p>
                )}
                {q.page && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-white/50">
                    Source: page {q.page}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={next}
                disabled={!answered}
                className={`group flex items-center gap-2 rounded-xl bg-[#9F4DFE] px-5 py-2.5 font-semibold text-white shadow-md shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-lg hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${focusRing}`}
              >
                {current + 1 >= questions.length ? "See results" : "Next"}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </div>
        ) : (
          /* Results */
          <div className="mt-6 space-y-4">
            <Reveal>
              <div className={card}>
                <p className="text-sm text-gray-600 dark:text-white/70">Your score</p>
                <p className="mt-1 text-5xl font-extrabold q-pop">
                  <span className="q-gradient-text">{score}</span>{" "}
                  <span className="text-2xl text-gray-500 dark:text-white/50">
                    / {questions.length}
                  </span>
                </p>
                <p className="mt-2 text-gray-700 dark:text-white/80">
                  {percent}% correct.{" "}
                  {percent >= 80
                    ? "You know this material well."
                    : percent >= 50
                      ? "A good start. Review the misses below."
                      : "Read the document again, then retry."}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => startQuiz(questions)}
                    className={`flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9F4DFE]/50 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:border-white/20 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${focusRing}`}
                  >
                    <RotateCcw size={16} /> Retry these questions
                  </button>
                  <button
                    type="button"
                    onClick={newQuiz}
                    className={`rounded-xl bg-[#9F4DFE] px-4 py-2 font-semibold text-white shadow-md shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-lg hover:shadow-[#9F4DFE]/40 ${focusRing}`}
                  >
                    New quiz
                  </button>
                </div>
              </div>
            </Reveal>

            {questions.some((item, i) => picked[i] !== item.answerIndex) && (
              <Reveal delay={120}>
                <div className={card}>
                  <h2 className="mb-3 text-lg font-extrabold">Review your misses</h2>
                  <ul className="space-y-4">
                    {questions.map((item, i) =>
                      picked[i] === item.answerIndex ? null : (
                        <li
                          key={i}
                          className="border-l-2 border-red-500 pl-3 text-sm q-fade-up"
                          style={{ animationDelay: `${i * 60}ms` }}
                        >
                          <p className="font-semibold">{item.question}</p>
                          <p className="mt-1 text-red-600 dark:text-red-400">
                            Your answer: {item.options[picked[i]]}
                          </p>
                          <p className="text-[#7C2FE0] dark:text-[#B87BFF]">
                            Correct: {item.options[item.answerIndex]}
                          </p>
                          {item.explanation && (
                            <p className="mt-1 text-gray-700 dark:text-white/80">
                              {item.explanation}
                            </p>
                          )}
                          {item.page && (
                            <p className="text-xs text-gray-500 dark:text-white/50">
                              Source: page {item.page}
                            </p>
                          )}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Quiz;