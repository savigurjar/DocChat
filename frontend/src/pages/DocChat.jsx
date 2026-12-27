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
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

function BotAvatar() {
  return (
    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500 text-black">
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
        className={`flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300 ${focusRing}`}
      >
        {sources.length} {sources.length === 1 ? "source" : "sources"}
        <ChevronDown size={14} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 space-y-2">
          {sources.map((s) => (
            <div key={s.id} className="rounded-r-lg border-l-2 border-emerald-500 bg-white p-3 dark:bg-black/40">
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
  // Changes whenever the chat is reset, so late replies are ignored
  const chatIdRef = useRef(0);
  const abortRef = useRef(null); // cancels the answer that is being written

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
    // "auto" while an answer is being written, because smooth scrolling lags behind fast updates
    messagesEndRef.current?.scrollIntoView({ behavior: isTyping ? "auto" : "smooth" });
  }, [messages, isTyping]);

  // Stop an unfinished answer if the page is closed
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

    // Bring back the saved conversation for this document
    setLoadingHistory(true);
    axiosClient
      .get(`/chat/${doc._id}/history`)
      .then(({ data }) => {
        if (chatId !== chatIdRef.current) return;
        if (data.messages.length > 0) setMessages([WELCOME, ...data.messages]);
      })
      .catch((err) => console.error("Failed to load the conversation", err)) // the chat still works without it
      .finally(() => {
        if (chatId === chatIdRef.current) setLoadingHistory(false);
      });
  };

  // New chat: delete the saved conversation, then start from the welcome message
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
    let started = false; // true once the first piece of the answer has arrived
    let finished = false; // true once the server said "done" or "error"

    // Adds a new piece of text to the answer that is being written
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

      if (chatId === chatIdRef.current && !finished) showError("The connection was interrupted. Please try again.");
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
    <div className="h-[calc(100dvh-4rem)] bg-white text-black dark:bg-black dark:text-white">
      <div className="mx-auto grid h-full max-w-6xl grid-rows-[minmax(0,2fr)_minmax(0,3fr)] gap-4 p-4 md:grid-cols-[280px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
        {/* Documents */}
        <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 p-3 dark:border-white/10 dark:bg-white/[0.03] md:p-4">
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
            className={`flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60 ${focusRing}`}
          >
            {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {isUploading ? "Reading document..." : "Upload document"}
          </button>
          {uploadError && (
            <p role="alert" className="mt-2 text-sm text-red-500">
              {uploadError}
            </p>
          )}
          <p className="mt-2 text-center text-xs text-gray-500 dark:text-white/50">PDF, DOCX, TXT or MD, up to 10 MB</p>

          <ul className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto">
            {documents.length === 0 && (
              <li className="rounded-xl border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500 dark:border-white/20 dark:text-white/60">
                No documents yet. Upload one to start asking questions.
              </li>
            )}

            {documents.map((doc) => (
              <li
                key={doc._id}
                className={`group flex items-center gap-1 rounded-xl border pr-2 text-sm transition ${
                  selected?._id === doc._id
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-gray-200 bg-white hover:border-emerald-500/50 dark:border-white/10 dark:bg-black"
                }`}
              >
                <button
                  type="button"
                  onClick={() => selected?._id !== doc._id && selectDocument(doc)}
                  aria-current={selected?._id === doc._id}
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl p-3 text-left ${focusRing}`}
                >
                  <FileText size={16} className="shrink-0 text-emerald-500" />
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
                  className={`rounded-lg p-1.5 text-gray-400 hover:bg-red-500/10 hover:text-red-500 focus:opacity-100 md:opacity-0 md:group-hover:opacity-100 ${focusRing}`}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Chat */}
        <main className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10">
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
                className={`flex shrink-0 items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10 ${focusRing}`}
              >
                <Plus size={16} /> New chat
              </button>
            )}
          </div>

          <div aria-live="polite" aria-busy={isTyping} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "model" && <BotAvatar />}
                <div
                  className={`min-w-0 max-w-[85%] break-words rounded-2xl px-4 py-2 text-sm ${
                    m.role === "user"
                      ? "whitespace-pre-wrap rounded-br-md bg-emerald-500 text-black"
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
                  {m.streaming && (
                    <span aria-hidden="true" className="mt-1 block h-1.5 w-8 animate-pulse rounded-full bg-emerald-500" />
                  )}
                  {m.role === "model" && <SourceList sources={m.sources} />}
                </div>
              </div>
            ))}

            {selected && !loadingHistory && messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pl-11">
                {SUGGESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => onSubmit({ message: question })}
                    className={`rounded-full border border-emerald-500/40 px-3 py-1.5 text-sm hover:bg-emerald-500/10 ${focusRing}`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {loadingHistory && (
              <div role="status" className="flex items-center gap-2 pl-11 text-sm text-gray-500 dark:text-white/60">
                <Loader2 size={16} className="animate-spin" /> Loading your conversation...
              </div>
            )}

            {isTyping && !messages[messages.length - 1]?.streaming && (
              <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-white/60">
                <BotAvatar />
                <Loader2 size={16} className="animate-spin" /> Searching the document...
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
              className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:opacity-60 dark:border-white/20"
            />
            <button
              type="submit"
              disabled={!selected || isTyping || loadingHistory}
              aria-label="Send question"
              className={`rounded-xl bg-emerald-500 px-4 text-black transition hover:bg-emerald-400 disabled:opacity-60 ${focusRing}`}
            >
              <Send size={18} />
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}

export default DocChat;