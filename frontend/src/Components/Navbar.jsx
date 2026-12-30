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

  return {
    theme,
    toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}

/* ---------- keyframes (injected once) ---------- */

const STYLES = `
  @keyframes nav-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes nav-slide-down {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes nav-shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  @keyframes nav-pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0.4); }
    70%  { box-shadow: 0 0 0 8px rgba(159, 77, 254, 0); }
    100% { box-shadow: 0 0 0 0 rgba(159, 77, 254, 0); }
  }

  .nav-fade-in   { animation: nav-fade-in 0.35s ease both; }
  .nav-slide-down{ animation: nav-slide-down 0.35s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .nav-pulse-ring{ animation: nav-pulse-ring 2.2s ease-out infinite; }

  .nav-link { position: relative; }
  .nav-link::after {
    content: "";
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 4px;
    height: 2px;
    border-radius: 2px;
    background: #9F4DFE;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .nav-link:hover::after { transform: scaleX(1); }
  .nav-link[aria-current="page"]::after { transform: scaleX(1); }

  .nav-cta-shimmer {
    position: relative;
    overflow: hidden;
  }
  .nav-cta-shimmer::before {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.35) 50%, transparent 80%);
    background-size: 200% 100%;
    animation: nav-shimmer 3.5s linear infinite;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`;

/* ---------- styles ---------- */

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE]";

const linkClass = ({ isActive }) =>
  `nav-link flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200 sm:px-3 ${focusRing} ${
    isActive
      ? "bg-[#9F4DFE]/15 text-[#7C2FE0] dark:text-[#B87BFF]"
      : "text-gray-600 hover:bg-gray-100 hover:text-black dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
  }`;

const iconButton =
  "grid size-10 place-items-center rounded-xl border border-gray-200 bg-white text-gray-600 transition-all duration-300 hover:scale-105 hover:border-[#9F4DFE]/40 hover:text-[#7C2FE0] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70 dark:hover:border-[#9F4DFE]/40 dark:hover:text-[#B87BFF]";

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

  const Logo = ({ onClick }) => (
    <Link to="/" className="group flex items-center gap-2.5" onClick={onClick}>
      <span className="grid size-9 place-items-center rounded-xl bg-[#9F4DFE] text-white shadow-md shadow-[#9F4DFE]/25 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
        <FileText size={20} strokeWidth={2.5} />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
        Doc<span className="text-[#7C2FE0] dark:text-[#B87BFF]">Chat</span>
      </span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-white/[0.06] dark:bg-[#080d0a]/80">
      <style>{STYLES}</style>

      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        {/* Logo */}
        <Logo onClick={() => setMenuOpen(false)} />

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
                    <span className="grid size-7 place-items-center rounded-full bg-[#9F4DFE]/15 text-xs font-bold text-[#7C2FE0] nav-pulse-ring dark:text-[#B87BFF]">
                      {user.firstName.charAt(0).toUpperCase()}
                    </span>
                    {user.firstName}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-100 hover:text-black ${focusRing} dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white`}
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-gray-100 hover:text-black ${focusRing} dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white`}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className={`nav-cta-shimmer rounded-lg bg-[#9F4DFE] px-3 py-1.5 text-sm font-semibold text-white shadow-md shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-lg hover:shadow-[#9F4DFE]/40 ${focusRing}`}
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
          className={`absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Panel */}
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`absolute inset-x-0 top-0 rounded-b-3xl border-b border-gray-200 bg-white p-5 shadow-2xl transition-all duration-300 ease-out dark:border-white/[0.07] dark:bg-[#0c120e] ${
            menuOpen
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0"
          }`}
        >
          <div className="flex items-center justify-between">
            <Logo onClick={() => setMenuOpen(false)} />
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
              appLinks.map(({ to, label, icon: Icon }, i) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    transitionDelay: menuOpen ? `${i * 60 + 80}ms` : "0ms",
                  }}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium transition-all duration-300 ${
                      menuOpen
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-4 opacity-0"
                    } ${
                      isActive
                        ? "bg-[#9F4DFE]/15 text-[#7C2FE0] dark:text-[#B87BFF]"
                        : "text-gray-700 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:text-white/70 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF]"
                    }`
                  }
                >
                  <span className="flex items-center gap-2">
                    <Icon size={18} />
                    {label}
                  </span>
                  <ChevronRight
                    size={16}
                    className="text-gray-400 transition-transform duration-300 group-hover:translate-x-0.5 dark:text-white/30"
                  />
                </NavLink>
              ))}

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              style={{
                transitionDelay: menuOpen
                  ? `${(isAuthenticated ? appLinks.length : 0) * 60 + 80}ms`
                  : "0ms",
              }}
              className={`flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium text-gray-700 transition-all duration-300 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:text-white/70 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${
                menuOpen
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-4 opacity-0"
              }`}
            >
              Home
              <ChevronRight
                size={16}
                className="text-gray-400 transition-transform duration-300 group-hover:translate-x-0.5 dark:text-white/30"
              />
            </Link>
          </nav>

          <div className="mt-6 border-t border-gray-200 pt-5 dark:border-white/[0.07]">
            {checking ? null : isAuthenticated ? (
              <div className="flex flex-col gap-3">
                {user?.firstName && (
                  <div className="flex items-center gap-2 px-1 text-sm text-gray-700 dark:text-white/70">
                    <span className="grid size-8 place-items-center rounded-full bg-[#9F4DFE]/15 text-xs font-bold text-[#7C2FE0] nav-pulse-ring dark:text-[#B87BFF]">
                      {user.firstName.charAt(0).toUpperCase()}
                    </span>
                    {user.firstName}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9F4DFE]/50 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-[#9F4DFE]/40 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${focusRing}`}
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
                  className={`nav-cta-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#9F4DFE] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 ${focusRing}`}
                >
                  Get started free
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9F4DFE]/50 hover:bg-[#9F4DFE]/5 hover:text-[#7C2FE0] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-[#9F4DFE]/40 dark:hover:bg-[#9F4DFE]/10 dark:hover:text-[#B87BFF] ${focusRing}`}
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