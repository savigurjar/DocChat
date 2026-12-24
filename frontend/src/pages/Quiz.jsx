import { useEffect, useState } from "react";
import { Link } from "react-router";
import { GraduationCap, Loader2, Check, X, ArrowRight, RotateCcw } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const fieldClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 dark:border-white/20 dark:bg-black";

const card = "rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-neutral-950 md:p-6";

const LETTERS = ["A", "B", "C", "D"];

function optionClass(state) {
  const base = `flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${focusRing}`;
  if (state === "correct") return `${base} border-emerald-500 bg-emerald-500/10`;
  if (state === "wrong") return `${base} border-red-500 bg-red-500/10`;
  if (state === "dim") return `${base} border-gray-200 opacity-60 dark:border-white/10`;
  return `${base} border-gray-300 hover:border-emerald-500 hover:bg-emerald-500/5 dark:border-white/20`;
}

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
  const [picked, setPicked] = useState([]); // chosen option index per question, null = not answered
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
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-500 text-black shadow-lg shadow-emerald-500/25">
            <GraduationCap size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Quiz</h1>
            <p className="text-gray-600 dark:text-white/70">Turn a document into a practice quiz.</p>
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
              Upload a document in Chat
            </Link>
          </div>
        ) : questions.length === 0 ? (
          /* Setup */
          <div className={`mt-6 space-y-4 ${card}`}>
            <div>
              <label htmlFor="quiz-doc" className="mb-1.5 block text-sm font-semibold">
                Document
              </label>
              <select id="quiz-doc" value={documentId} onChange={(e) => setDocumentId(e.target.value)} className={fieldClass}>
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
                <select id="quiz-count" value={count} onChange={(e) => setCount(Number(e.target.value))} className={fieldClass}>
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
                <select id="quiz-level" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={fieldClass}>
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
              className={`flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60 ${focusRing}`}
            >
              {generating && <Loader2 size={18} className="animate-spin" />}
              {generating ? "Writing your quiz..." : "Start quiz"}
            </button>

            {error && (
              <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
        ) : playing ? (
          /* Question */
          <div className={`mt-6 ${card}`}>
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-white/70">
              <span>
                Question {current + 1} of {questions.length}
              </span>
              <span>Score: {score}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${((current + (answered ? 1 : 0)) / questions.length) * 100}%` }}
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
                    className={optionClass(state)}
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border border-current text-xs font-bold">
                      {state === "correct" ? <Check size={14} /> : state === "wrong" ? <X size={14} /> : LETTERS[i]}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {answered && (
              <div role="status" className="mt-4 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/10">
                <p className="font-bold">{picked[current] === q.answerIndex ? "Correct" : "Not quite"}</p>
                {q.explanation && <p className="mt-1 text-gray-700 dark:text-white/80">{q.explanation}</p>}
                {q.page && <p className="mt-1 text-xs text-gray-500 dark:text-white/50">Source: page {q.page}</p>}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={next}
                disabled={!answered}
                className={`flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50 ${focusRing}`}
              >
                {current + 1 >= questions.length ? "See results" : "Next"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          /* Results */
          <div className="mt-6 space-y-4">
            <div className={card}>
              <p className="text-sm text-gray-600 dark:text-white/70">Your score</p>
              <p className="mt-1 text-5xl font-extrabold">
                {score} <span className="text-2xl text-gray-500 dark:text-white/50">/ {questions.length}</span>
              </p>
              <p className="mt-2 text-gray-700 dark:text-white/80">
                {percent}% correct.{" "}
                {percent >= 80 ? "You know this material well." : percent >= 50 ? "A good start. Review the misses below." : "Read the document again, then retry."}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startQuiz(questions)}
                  className={`flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 font-semibold transition hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10 ${focusRing}`}
                >
                  <RotateCcw size={16} /> Retry these questions
                </button>
                <button
                  type="button"
                  onClick={newQuiz}
                  className={`rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black transition hover:bg-emerald-400 ${focusRing}`}
                >
                  New quiz
                </button>
              </div>
            </div>

            {questions.some((item, i) => picked[i] !== item.answerIndex) && (
              <div className={card}>
                <h2 className="mb-3 text-lg font-extrabold">Review your misses</h2>
                <ul className="space-y-4">
                  {questions.map((item, i) =>
                    picked[i] === item.answerIndex ? null : (
                      <li key={i} className="border-l-2 border-red-500 pl-3 text-sm">
                        <p className="font-semibold">{item.question}</p>
                        <p className="mt-1 text-red-600 dark:text-red-400">Your answer: {item.options[picked[i]]}</p>
                        <p className="text-emerald-700 dark:text-emerald-400">Correct: {item.options[item.answerIndex]}</p>
                        {item.explanation && <p className="mt-1 text-gray-700 dark:text-white/80">{item.explanation}</p>}
                        {item.page && <p className="text-xs text-gray-500 dark:text-white/50">Source: page {item.page}</p>}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Quiz;
