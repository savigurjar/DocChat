import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Send, Upload, FileText, Trash2, Loader2, ChevronDown } from "lucide-react";
import axiosClient from "../utils/axiosClient";
import ReactMarkdown from "react-markdown";

const WELCOME = {
  role: "model",
  parts: [{ text: "Hi 👋 Ask me anything about this document. I'll answer from its content and show where I found it." }],
};

function SourceList({ sources }) {
  const [open, setOpen] = useState(false);
  if (!sources?.length) return null;

  return (
    <div className="mt-2 text-xs">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-gray-500 dark:text-white/60 hover:underline"
      >
        {sources.length} sources
        <ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>

      {open && (
        <div className="mt-2 space-y-2">
          {sources.map((s) => (
            <div key={s.id} className="rounded-lg border border-gray-200 dark:border-white/10 p-2">
              <p className="font-semibold">[{s.id}] Page {s.page}</p>
              <p className="text-gray-600 dark:text-white/70">{s.text}</p>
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
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const selectDocument = (doc) => {
    setSelected(doc);
    setMessages([WELCOME]);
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

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/document/${id}`);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
      if (selected?._id === id) {
        setSelected(null);
        setMessages([WELCOME]);
      }
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const onSubmit = async (data) => {
    if (!selected) return;

    const userMsg = { role: "user", parts: [{ text: data.message }] };
    const history = messages.filter((m) => m !== WELCOME);

    setMessages((prev) => [...prev, userMsg]);
    reset();
    setIsTyping(true);

    try {
      const response = await axiosClient.post(`/chat/${selected._id}`, {
        question: data.message,
        history,
      });

      setMessages((prev) => [
        ...prev,
        { role: "model", parts: [{ text: response.data.message }], sources: response.data.sources },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "model", parts: [{ text: err.response?.data?.message || "Something went wrong. Please try again." }] },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      <div className="max-w-6xl mx-auto p-4 grid gap-4 md:grid-cols-[280px_1fr] h-screen">
        {/* Documents */}
        <aside className="flex flex-col rounded-2xl border border-gray-200 dark:border-white/10 p-4 overflow-hidden">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black hover:bg-emerald-400 disabled:opacity-60"
          >
            {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {isUploading ? "Reading document..." : "Upload document"}
          </button>
          {uploadError && <p className="mt-2 text-sm text-red-500">{uploadError}</p>}
          <p className="mt-2 text-xs text-gray-500 dark:text-white/50">PDF, DOCX, TXT or MD, up to 10 MB</p>

          <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
            {documents.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-white/60">
                No documents yet. Upload one to start asking questions.
              </p>
            )}

            {documents.map((doc) => (
              <div
                key={doc._id}
                onClick={() => selectDocument(doc)}
                className={`group flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm ${
                  selected?._id === doc._id
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                }`}
              >
                <FileText size={16} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{doc.filename}</p>
                  <p className="text-xs text-gray-500 dark:text-white/50">
                    {doc.pageCount} {doc.pageCount === 1 ? "page" : "pages"} · {doc.chunkCount} passages
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(doc._id);
                  }}
                  aria-label={`Delete ${doc.filename}`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Chat */}
        <main className="flex flex-col rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="border-b border-gray-200 dark:border-white/10 px-6 py-4">
            <h2 className="text-lg font-extrabold">{selected ? selected.filename : "Chat with your documents"}</h2>
            <p className="text-sm text-gray-500 dark:text-white/60">
              {selected ? "Answers come only from this document." : "Select or upload a document to begin."}
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                    m.role === "user"
                      ? "whitespace-pre-wrap bg-emerald-500 text-black"
                      : "bg-gray-100 dark:bg-white/10"
                  }`}
                >
                  {m.role === "model" ? (
                    <ReactMarkdown components={markdownComponents}>{m.parts[0].text}</ReactMarkdown>
                  ) : (
                    m.parts[0].text
                  )}
                  {m.role === "model" && <SourceList sources={m.sources} />}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/60">
                <Loader2 size={16} className="animate-spin" /> Searching the document...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex gap-2 border-t border-gray-200 dark:border-white/10 p-4"
          >
            <input
              {...register("message", { required: true })}
              disabled={!selected || isTyping}
              placeholder={selected ? "Ask a question about this document" : "Select a document first"}
              className="flex-1 rounded-xl border border-gray-300 bg-transparent px-4 py-2 outline-none focus:border-emerald-500 dark:border-white/20"
            />
            <button
              type="submit"
              disabled={!selected || isTyping}
              aria-label="Send question"
              className="rounded-xl bg-emerald-500 px-4 text-black hover:bg-emerald-400 disabled:opacity-60"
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
