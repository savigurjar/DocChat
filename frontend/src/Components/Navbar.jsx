import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  FileText,
  LogOut,
   GraduationCap,
  MessageSquare,
  Target,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";
import { logoutUser } from "../features/authSlice";

/* ---------- theme hook ---------- */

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
      /* ignore */
    }
  }, [theme]);

  return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}

/* ---------- styles ---------- */

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const linkClass = ({ isActive }) =>
  `flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition sm:px-3 ${focusRing} ${
    isActive
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : "text-gray-600 hover:bg-gray-100 hover:text-black dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
  }`;

const iconButton =
  "grid size-10 place-items-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-gray-300 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70 dark:hover:border-white/30 dark:hover:text-white";

const appLinks = [
  { to: "/chat", label: "Chat", icon: MessageSquare },
  { to: "/job-match", label: "Job match", icon: Target },
    { to: "/quiz", label: "Quiz", icon: GraduationCap },
];

/* ---------- component ---------- */

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, checking } = useSelector((state) => state.auth);
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setMenuOpen(false);
    navigate("/");
  };

  /* close menu on Escape */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /* lock body scroll while menu open */
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  /* close menu when crossing to desktop */
  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => e.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/80 backdrop-blur dark:border-white/[0.06] dark:bg-[#080d0a]/80">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-400 text-black">
            <FileText size={20} strokeWidth={2.5} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Doc<span className="text-emerald-600 dark:text-emerald-400">Chat</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {isAuthenticated &&
            appLinks.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass}>
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className={iconButton}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Desktop auth */}
          <div className="hidden items-center gap-2 md:flex">
            {checking ? null : isAuthenticated ? (
              <>
                {user?.firstName && (
                  <span className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-gray-700 dark:text-white/70">
                    <span className="grid size-7 place-items-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {user.firstName.charAt(0).toUpperCase()}
                    </span>
                    {user.firstName}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black ${focusRing} dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white`}
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black ${focusRing} dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white`}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className={`rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-black transition hover:bg-emerald-400 ${focusRing}`}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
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

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${
          menuOpen ? "visible" : "invisible"
        }`}
        aria-hidden={!menuOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity duration-200 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Panel */}
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`absolute inset-x-0 top-0 rounded-b-3xl border-b border-gray-200 bg-white p-5 shadow-2xl transition-transform duration-300 ease-out dark:border-white/[0.07] dark:bg-[#0c120e] ${
            menuOpen ? "translate-y-0" : "-translate-y-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-400 text-black">
                <FileText size={20} strokeWidth={2.5} />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Doc<span className="text-emerald-600 dark:text-emerald-400">Chat</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className={iconButton}
            >
              <X size={18} />
            </button>
          </div>

          <nav className="mt-6 flex flex-col">
            {isAuthenticated &&
              appLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium transition ${
                      isActive
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "text-gray-700 hover:bg-gray-50 hover:text-emerald-700 dark:text-white/70 dark:hover:bg-white/[0.04] dark:hover:text-emerald-400"
                    }`
                  }
                >
                  <span className="flex items-center gap-2">
                    <Icon size={18} />
                    {label}
                  </span>
                  <ChevronRight size={16} className="text-gray-400 dark:text-white/30" />
                </NavLink>
              ))}

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium text-gray-700 transition hover:bg-gray-50 hover:text-emerald-700 dark:text-white/70 dark:hover:bg-white/[0.04] dark:hover:text-emerald-400"
            >
              Home
              <ChevronRight size={16} className="text-gray-400 dark:text-white/30" />
            </Link>
          </nav>

          <div className="mt-6 border-t border-gray-200 pt-5 dark:border-white/[0.07]">
            {checking ? null : isAuthenticated ? (
              <div className="flex flex-col gap-3">
                {user?.firstName && (
                  <div className="flex items-center gap-2 px-1 text-sm text-gray-700 dark:text-white/70">
                    <span className="grid size-8 place-items-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {user.firstName.charAt(0).toUpperCase()}
                    </span>
                    {user.firstName}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30 dark:hover:bg-white/[0.08]"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-black shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300"
                >
                  Get started free
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30 dark:hover:bg-white/[0.08]"
                >
                  Log in
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;