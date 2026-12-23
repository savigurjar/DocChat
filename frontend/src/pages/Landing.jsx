import { Link } from "react-router";
import { useSelector } from "react-redux";
import { ArrowRight, ArrowUp, Check, FileText, MessageSquare, Plus, Quote, SearchCheck, Upload } from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const primaryButton = `inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-black shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 ${focusRing}`;

const secondaryButton = `inline-flex items-center rounded-xl border border-gray-300 px-5 py-3 font-semibold transition hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10 ${focusRing}`;

const card =
  "rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]";

function Actions({ isAuthenticated }) {
  if (isAuthenticated) {
    return (
      <Link to="/chat" className={primaryButton}>
        Open your documents <ArrowRight size={18} />
      </Link>
    );
  }

  return (
    <>
      <Link to="/signup" className={primaryButton}>
        Create an account <ArrowRight size={18} />
      </Link>
      <Link to="/login" className={secondaryButton}>
        Log in
      </Link>
    </>
  );
}

function Question({ children }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-emerald-500 px-4 py-2 text-black">{children}</p>
    </div>
  );
}

function DemoChat() {
  return (
    <div className="relative min-w-0">
      <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-emerald-500/15 blur-2xl" />

      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-white/10 dark:bg-neutral-950">
        <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold dark:border-white/10 dark:bg-white/5">
          <FileText size={16} className="text-emerald-500" />
          lease-agreement.pdf
        </div>

        <div className="space-y-3 p-4 text-sm">
          <Question>How much notice do I have to give before moving out?</Question>

          <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3 dark:bg-white/10">
            <p>
              You need to give 60 days of written notice before the lease ends.
              <span className="ml-1.5 inline-block rounded bg-emerald-500/20 px-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                1
              </span>
            </p>
            <figure className="mt-3 rounded-r-lg border-l-2 border-emerald-500 bg-white p-3 text-xs dark:bg-black/40">
              <figcaption className="flex items-center gap-1 font-semibold">
                <Quote size={12} className="text-emerald-500" /> Page 4
              </figcaption>
              <blockquote className="mt-1 text-gray-600 dark:text-white/70">
                Either party must give written notice no fewer than sixty (60) days before the end of the term...
              </blockquote>
            </figure>
          </div>

          <Question>Am I allowed to keep a dog?</Question>

          <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-gray-100 px-4 py-2 dark:bg-white/10">
            I couldn&apos;t find that in your document.
          </p>
        </div>

        {/* Decorative only: not a real input */}
        <div aria-hidden="true" className="border-t border-gray-200 p-3 dark:border-white/10">
          <div className="flex items-center justify-between rounded-xl border border-gray-200 py-2 pl-4 pr-2 text-sm text-gray-400 dark:border-white/10 dark:text-white/40">
            Ask about this document
            <span className="grid size-7 place-items-center rounded-lg bg-emerald-500 text-black">
              <ArrowUp size={16} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const steps = [
  { icon: Upload, title: "Upload", text: "Add a PDF, Word or text file. It is read and indexed in a few seconds." },
  { icon: MessageSquare, title: "Ask", text: "Type a question in plain language, the way you would ask a colleague." },
  { icon: SearchCheck, title: "Check the source", text: "Every answer lists the passages it used, with page numbers." },
];

function Landing() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="bg-white text-black dark:bg-black dark:text-white">
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(16,185,129,0.14),transparent_55%)]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <FileText size={14} /> PDF, Word and text files
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">
              Ask your documents. Get answers with <span className="text-emerald-500">page numbers.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-gray-600 dark:text-white/70">
              Upload a contract, a paper or a resume. DocChat answers only from what is written in it, and shows the
              passage it used. If the answer is not there, it says so.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Actions isAuthenticated={isAuthenticated} />
            </div>
          </div>

          <DemoChat />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className={card}>
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Icon size={20} />
                </span>
                <span aria-hidden="true" className="text-3xl font-extrabold text-gray-200 dark:text-white/10">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-white/70">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-2">
        <div className={card}>
          <h2 className="text-xl font-extrabold">Chat with one document</h2>
          <p className="mt-2 text-gray-600 dark:text-white/70">
            Summaries, definitions, dates, clauses. Ask follow-up questions and the answers stay tied to the file.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {["Summaries", "Definitions", "Dates", "Clauses"].map((item) => (
              <li key={item} className="rounded-full bg-gray-100 px-3 py-1 dark:bg-white/10">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className={card}>
          <h2 className="text-xl font-extrabold">Match a resume to a job</h2>
          <p className="mt-2 text-gray-600 dark:text-white/70">
            Paste a job description and see which keywords your resume covers, which ones are missing, and how to
            reword your bullet points.
          </p>
          <p className="mt-5 text-xs font-semibold text-gray-500 dark:text-white/50">Example</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {["React", "Node.js"].map((word) => (
              <li
                key={word}
                className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-300"
              >
                <Check size={14} /> {word}
                <span className="sr-only">covered</span>
              </li>
            ))}
            <li className="flex items-center gap-1 rounded-full border border-dashed border-gray-300 px-3 py-1 text-gray-600 dark:border-white/20 dark:text-white/60">
              <Plus size={14} /> Docker
              <span className="sr-only">missing</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="text-2xl font-extrabold">Have a document you need answers from?</h2>
            <p className="mt-1 text-gray-600 dark:text-white/70">Upload it and ask your first question.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Actions isAuthenticated={isAuthenticated} />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;