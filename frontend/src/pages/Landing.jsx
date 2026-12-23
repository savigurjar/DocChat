import { Link } from "react-router";
import { useSelector } from "react-redux";
import { FileText, Quote } from "lucide-react";

function DemoChat() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
      <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 text-sm font-semibold dark:border-white/10">
        <FileText size={16} className="text-emerald-500" />
        lease-agreement.pdf
      </div>

      <div className="space-y-3 p-4 text-sm">
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-2xl bg-emerald-500 px-4 py-2 text-black">
            How much notice do I have to give before moving out?
          </p>
        </div>

        <div className="max-w-[90%] rounded-2xl bg-gray-100 px-4 py-2 dark:bg-white/10">
          <p>You need to give 60 days of written notice before the lease ends [1].</p>
          <div className="mt-2 rounded-lg border border-gray-200 p-2 text-xs dark:border-white/10">
            <p className="flex items-center gap-1 font-semibold">
              <Quote size={12} /> Page 4
            </p>
            <p className="mt-1 text-gray-600 dark:text-white/70">
              Either party must give written notice no fewer than sixty (60) days before the end of the term...
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-2xl bg-emerald-500 px-4 py-2 text-black">Am I allowed to keep a dog?</p>
        </div>

        <p className="max-w-[90%] rounded-2xl bg-gray-100 px-4 py-2 dark:bg-white/10">
          I couldn&apos;t find that in your document.
        </p>
      </div>
    </div>
  );
}

const steps = [
  { title: "Upload", text: "Add a PDF, Word or text file. It is read and indexed in a few seconds." },
  { title: "Ask", text: "Type a question in plain language, the way you would ask a colleague." },
  { title: "Check the source", text: "Every answer lists the passages it used, with page numbers." },
];

function Landing() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="bg-white text-black dark:bg-black dark:text-white">
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
            Ask your documents. Get answers with page numbers.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-gray-600 dark:text-white/70">
            Upload a contract, a paper or a resume. DocChat answers only from what is written in it, and shows the
            passage it used. If the answer is not there, it says so.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {isAuthenticated ? (
              <Link to="/chat" className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-black hover:bg-emerald-400">
                Open your documents
              </Link>
            ) : (
              <>
                <Link to="/signup" className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-black hover:bg-emerald-400">
                  Create an account
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-gray-300 px-5 py-2.5 font-semibold hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <DemoChat />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-extrabold">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-emerald-500 pt-3">
              <p className="font-bold">
                {i + 1}. {step.title}
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-white/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-extrabold">Chat with one document</h2>
            <p className="mt-2 text-gray-600 dark:text-white/70">
              Summaries, definitions, dates, clauses. Ask follow-up questions and the answers stay tied to the file.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-extrabold">Match a resume to a job</h2>
            <p className="mt-2 text-gray-600 dark:text-white/70">
              Paste a job description and see which keywords your resume covers, which ones are missing, and how to
              reword your bullet points.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;
