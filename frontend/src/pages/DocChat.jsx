import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Send, Upload, FileText, Trash2, Loader2, ChevronDown, Plus } from "lucide-react";
import axiosClient from "../utils/axiosClient";
import { streamChat } from "../utils/streamChat";
import ReactMarkdown from "react-markdown";

const WELCOME = {
  role: "model",
  parts: [{ text: "Hi 👋 Ask me anything about this document. I'll answer from its content and show where I found it." }],
};

const SUGGESTIONS = ["Summarise this document", "What are the important dates?", "List the main points"];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE]";

/* -----------------------------
   Keyframes (injected once)
----------------------------- */

const STYLES = `
  @keyframes dc-fade-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes dc-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes dc-pop {
    0%   { transform: scale(0.9); opacity: 0; }
    60%  { transform: scale(1.02); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes dc-pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0.4); }
    70%  { box-shadow: 0 0 0 10px rgba(159, 77, 254, 0); }
    100% { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0); }
  }
  @keyframes dc-float {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-5px); }
  }
  @keyframes dc-caret {
    0%, 100% { opacity: 1; transform: scaleX(1); }
    50%      { opacity: 0.35; transform: scaleX(0.6); }
  }
  @keyframes dc-gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }

  .dc-fade-up  { animation: dc-fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .dc-fade-in  { animation: dc-fade-in 0.5s ease both; }
  .dc-pop      { animation: dc-pop 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .dc-float    { animation: dc-float 4s ease-in-out infinite; }
  .dc-pulse-ring { animation: dc-pulse-ring 2.2s ease-out infinite; }

  .dc-caret {
    display: inline-block;
    width: 0.5rem;
    height: 0.9rem;
    margin-left: 2px;
    border-radius: 2px;
    background: #9F4DFE;
    animation: dc-caret 1s ease-in-out infinite;
    vertical-align: text-bottom;
  }

  .dc-gradient-text {
    background: linear-gradient(110deg, #9F4DFE, #B87BFF, #D4B0FF, #9F4DFE);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: dc-gradient-shift 6s ease infinite;
  }

  .dc-reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: opacity, transform;
  }
  .dc-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
    .dc-reveal { opacity: 1; transform: none; }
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
      className={`dc-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* -----------------------------
   Building blocks
----------------------------- */

function BotAvatar() {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#9F4DFE] text-white shadow-md shadow-[#9F4DFE]/25 transition-transform duration-300 hover:scale-110"
    >
      <FileText size={16} />
    </span>
  );
}

function SourceList({ sources }) {
  const [open, setOpen] = useState(false);
  if (!sources?.length) return null;

  return (
    <div className="mt-3 text-xs">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex items-center gap-1 rounded-full bg-[#9F4DFE]/15 px-3 py-1 font-semibold text-[#7C2FE0] transition-colors duration-200 hover:bg-[#9F4DFE]/25 dark:text-[#B87BFF] ${focusRing}`}
      >
        <span className="size-1.5 rounded-full bg-[#9F4DFE] dc-pulse-ring" />
        {sources.length} {sources.length === 1 ? "source" : "sources"}
        <ChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-2 space-y-2 dc-fade-up">
          {sources.map((s, i) => (
            <div
              key={s.id}
              style={{ animationDelay: `${i * 60}ms` }}
              className="rounded-r-lg border-l-2 border-[#9F4DFE] bg-white p-3 transition-colors duration-200 hover:bg-[#9F4DFE]/5 dark:bg-black/40 dark:hover:bg-[#9F4DFE]/10"
            >
              <p className="font-semibold">
                [{s.id}] Page {s.page}
              </p>
              <p className="mt-1 text-gray-600 dark:text-white/70">{s.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const markdownComponents = {
  h1: ({ node, ...props }) => <h3 className="mt-3 mb-1 text-base font-bold" {...props} />,
  h2: ({ node, ...props }) => <h3 className="mt-3 mb-1 text-base font-bold" {...props} />,
  h3: ({ node, ...props }) => <h4 className="mt-3 mb-1 font-bold" {...props} />,
  p: ({ node, ...props }) => <p className="my-2" {...props} />,
  ul: ({ node, ...props }) => <ul className="my-2 ml-5 list-disc space-y-1" {...props} />,
  ol: ({ node, ...props }) => <ol className="my-2 ml-5 list-decimal space-y-1" {...props} />,
  hr: () => <hr className="my-3 border-gray-300 dark:border-white/20" />,
  code: ({ node, ...props }) => (
    <code className="rounded bg-black/10 px-1 py-0.5 dark:bg-white/10" {...props} />
  ),
};

/* -----------------------------
   Main component
----------------------------- */

function DocChat() {
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([WELCOME]);
  const [isTyping, setIsTyping] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const selectedIdRef = useRef(null);
  const chatIdRef = useRef(0);
  const abortRef = useRef(null);

  const { register, handleSubmit, reset } = useForm();

  const fetchDocuments = async () => {
    try {
      const { data } = await axiosClient.get("/document");
      setDocuments(data.documents);
    } catch (err) {
      console.error("Failed to load documents", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isTyping ? "auto" : "smooth" });
  }, [messages, isTyping]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const selectDocument = (doc) => {
    abortRef.current?.abort();
    chatIdRef.current += 1;
    const chatId = chatIdRef.current;
    selectedIdRef.current = doc?._id ?? null;
    setSelected(doc);
    setMessages([WELCOME]);
    setIsTyping(false);
    setLoadingHistory(false);
    if (!doc) return;

    setLoadingHistory(true);
    axiosClient
      .get(`/chat/${doc._id}/history`)
      .then(({ data }) => {
        if (chatId !== chatIdRef.current) return;
        if (data.messages.length > 0) setMessages([WELCOME, ...data.messages]);
      })
      .catch((err) => console.error("Failed to load the conversation", err))
      .finally(() => {
        if (chatId === chatIdRef.current) setLoadingHistory(false);
      });
  };

  const startNewChat = async () => {
    if (!selected) return;

    try {
      await axiosClient.delete(`/chat/${selected._id}/history`);
      abortRef.current?.abort();
      chatIdRef.current += 1;
      setMessages([WELCOME]);
      setIsTyping(false);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "model", isError: true, parts: [{ text: "Could not start a new chat. Please try again." }] },
      ]);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    setUploadError("");

    try {
      const { data } = await axiosClient.post("/document/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDocuments((prev) => [data.document, ...prev]);
      selectDocument(data.document);
    } catch (err) {
      setUploadError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async ({ _id: id, filename }) => {
    if (!window.confirm(`Delete ${filename}?`)) return;
    setUploadError("");

    try {
      await axiosClient.delete(`/document/${id}`);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
      if (selectedIdRef.current === id) selectDocument(null);
    } catch (err) {
      setUploadError(err.response?.data?.message || "Delete failed. Please try again.");
    }
  };

  const onSubmit = async (data) => {
    if (!selected) return;

    const userMsg = { role: "user", parts: [{ text: data.message }] };
    const chatId = chatIdRef.current;
    const controller = new AbortController();
    abortRef.current = controller;

    setMessages((prev) => [...prev, userMsg]);
    reset();
    setIsTyping(true);

    let sources;
    let started = false;
    let finished = false;

    const addText = (text) => {
      if (!started) {
        started = true;
        setMessages((prev) => [...prev, { role: "model", streaming: true, parts: [{ text }], sources }]);
        return;
      }
      setMessages((prev) =>
        prev.map((m, i) =>
          i === prev.length - 1 && m.streaming ? { ...m, parts: [{ text: m.parts[0].text + text }] } : m
        )
      );
    };

    const showError = (text) =>
      setMessages((prev) => [
        ...prev.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
        { role: "model", isError: true, parts: [{ text }] },
      ]);

    try {
      await streamChat(selected._id, data.message, {
        signal: controller.signal,
        onEvent: (event) => {
          if (chatId !== chatIdRef.current) return;

          if (event.type === "sources") {
            sources = event.sources;
          } else if (event.type === "token") {
            addText(event.text);
          } else if (event.type === "done") {
            finished = true;
            setMessages((prev) => prev.map((m) => (m.streaming ? { ...m, streaming: false } : m)));
          } else if (event.type === "error") {
            finished = true;
            showError(event.message);
          }
        },
      });

      if (chatId === chatIdRef.current && !finished)
        showError("The connection was interrupted. Please try again.");
    } catch (err) {
      if (err.name === "AbortError" || chatId !== chatIdRef.current) return;
      showError(
        err instanceof TypeError
          ? "Could not reach the server. Check your connection and try again."
          : err.message || "Something went wrong. Please try again."
      );
    } finally {
      if (chatId === chatIdRef.current) setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100dvh-4rem)] bg-white text-black selection:bg-[#9F4DFE] selection:text-white dark:bg-black dark:text-white">
      <style>{STYLES}</style>

      {/* Ambient violet glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-0 mx-auto h-[360px] w-[720px] max-w-full rounded-full bg-[#9F4DFE]/10 blur-[120px] dark:bg-[#9F4DFE]/[0.08]" />

      <div className="relative mx-auto grid h-full max-w-6xl grid-rows-[minmax(0,2fr)_minmax(0,3fr)] gap-4 p-4 md:grid-cols-[280px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
        {/* Documents */}
        <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 p-3 dc-fade-up dark:border-white/10 dark:bg-white/[0.03] md:p-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`flex items-center justify-center gap-2 rounded-xl bg-[#9F4DFE] px-4 py-2.5 font-semibold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${focusRing}`}
          >
            {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {isUploading ? "Reading document..." : "Upload document"}
          </button>
          {uploadError && (
            <p role="alert" className="mt-2 text-sm text-red-500 dc-fade-in">
              {uploadError}
            </p>
          )}
          <p className="mt-2 text-center text-xs text-gray-500 dark:text-white/50">
            PDF, DOCX, TXT or MD, up to 10 MB
          </p>

          <ul className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto">
            {documents.length === 0 && (
              <li className="rounded-xl border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500 transition-colors duration-300 hover:border-[#9F4DFE]/50 dark:border-white/20 dark:text-white/60">
                No documents yet. Upload one to start asking questions.
              </li>
            )}

            {documents.map((doc, i) => (
              <li
                key={doc._id}
                style={{ animationDelay: `${i * 50}ms` }}
                className={`dc-fade-up group flex items-center gap-1 rounded-xl border pr-2 text-sm transition-all duration-300 hover:-translate-y-0.5 ${
                  selected?._id === doc._id
                    ? "border-[#9F4DFE] bg-[#9F4DFE]/10 shadow-md shadow-[#9F4DFE]/15"
                    : "border-gray-200 bg-white hover:border-[#9F4DFE]/50 dark:border-white/10 dark:bg-black"
                }`}
              >
                <button
                  type="button"
                  onClick={() => selected?._id !== doc._id && selectDocument(doc)}
                  aria-current={selected?._id === doc._id}
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl p-3 text-left ${focusRing}`}
                >
                  <FileText size={16} className="shrink-0 text-[#9F4DFE]" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{doc.filename}</span>
                    <span className="block text-xs text-gray-500 dark:text-white/50">
                      {doc.pageCount} {doc.pageCount === 1 ? "page" : "pages"} · {doc.chunkCount} passages
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  aria-label={`Delete ${doc.filename}`}
                  className={`rounded-lg p-1.5 text-gray-400 transition-colors duration-200 hover:bg-red-500/10 hover:text-red-500 focus:opacity-100 md:opacity-0 md:group-hover:opacity-100 ${focusRing}`}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Chat */}
        <main className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 dc-fade-up dark:border-white/10">
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-white/10 md:px-6">
            <div className="min-w-0">
              <h2 className="truncate font-extrabold md:text-lg">
                {selected ? selected.filename : "Chat with your documents"}
              </h2>
              <p className="text-xs text-gray-500 dark:text-white/60 md:text-sm">
                {selected ? "Answers come only from this document." : "Select or upload a document to begin."}
              </p>
            </div>
            {selected && messages.length > 1 && (
              <button
                type="button"
                onClick={startNewChat}
                disabled={isTyping}
                className={`flex shrink-0 items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium transition-all duration-300 hover:border-[#9F4DFE]/50 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] disabled:opacity-60 dark:border-white/20 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${focusRing}`}
              >
                <Plus size={16} /> New chat
              </button>
            )}
          </div>

          <div
            aria-live="polite"
            aria-busy={isTyping}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 md:p-6"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-3 dc-fade-up ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "model" && <BotAvatar />}
                <div
                  className={`min-w-0 max-w-[85%] break-words rounded-2xl px-4 py-2 text-sm transition-shadow duration-300 ${
                    m.role === "user"
                      ? "whitespace-pre-wrap rounded-br-md bg-[#9F4DFE] text-white shadow-md shadow-[#9F4DFE]/25"
                      : m.isError
                        ? "rounded-tl-md bg-red-500/10 text-red-600 dark:text-red-400"
                        : "rounded-tl-md bg-gray-100 dark:bg-white/10"
                  }`}
                >
                  {m.role === "model" ? (
                    <ReactMarkdown components={markdownComponents}>{m.parts[0].text}</ReactMarkdown>
                  ) : (
                    m.parts[0].text
                  )}
                  {m.streaming && <span aria-hidden="true" className="dc-caret" />}
                  {m.role === "model" && <SourceList sources={m.sources} />}
                </div>
              </div>
            ))}

            {selected && !loadingHistory && messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pl-11">
                {SUGGESTIONS.map((question, i) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => onSubmit({ message: question })}
                    style={{ animationDelay: `${i * 80}ms` }}
                    className={`dc-fade-up rounded-full border border-[#9F4DFE]/40 px-3 py-1.5 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9F4DFE]/10 hover:shadow-md hover:shadow-[#9F4DFE]/20 ${focusRing}`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {loadingHistory && (
              <div
                role="status"
                className="flex items-center gap-2 pl-11 text-sm text-gray-500 dc-fade-in dark:text-white/60"
              >
                <Loader2 size={16} className="animate-spin text-[#9F4DFE]" /> Loading your conversation...
              </div>
            )}

            {isTyping && !messages[messages.length - 1]?.streaming && (
              <div className="flex items-center gap-3 text-sm text-gray-500 dc-fade-in dark:text-white/60">
                <BotAvatar />
                <Loader2 size={16} className="animate-spin text-[#9F4DFE]" /> Searching the document...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex gap-2 border-t border-gray-200 p-3 dark:border-white/10 md:p-4"
          >
            <input
              {...register("message", { required: true })}
              disabled={!selected || isTyping || loadingHistory}
              aria-label="Your question"
              autoComplete="off"
              placeholder={selected ? "Ask a question about this document" : "Select a document first"}
              className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 outline-none transition-colors duration-200 focus:border-[#9F4DFE] focus:ring-4 focus:ring-[#9F4DFE]/15 disabled:opacity-60 dark:border-white/20"
            />
            <button
              type="submit"
              disabled={!selected || isTyping || loadingHistory}
              aria-label="Send question"
              className={`group rounded-xl bg-[#9F4DFE] px-4 text-white shadow-md shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-lg hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${focusRing}`}
            >
              <Send
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}

export default DocChat;