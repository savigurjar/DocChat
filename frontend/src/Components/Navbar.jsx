import { Link, NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FileText, LogOut, MessageSquare, Target } from "lucide-react";
import { logoutUser } from "../features/authSlice";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const linkClass = ({ isActive }) =>
  `flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition sm:px-3 ${focusRing} ${
    isActive
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : "text-gray-600 hover:bg-gray-100 hover:text-black dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
  }`;

const appLinks = [
  { to: "/chat", label: "Chat", icon: MessageSquare },
  { to: "/job-match", label: "Job match", icon: Target },
];

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, checking } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-gray-200 bg-white/80 text-black backdrop-blur-md dark:border-white/10 dark:bg-black/80 dark:text-white">
      <nav className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2 sm:gap-6">
          <Link to="/" className={`flex items-center gap-2 rounded-lg text-lg font-extrabold tracking-tight ${focusRing}`}>
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500 text-black">
              <FileText size={18} />
            </span>
            <span className={isAuthenticated ? "sr-only sm:not-sr-only" : ""}>DocChat</span>
          </Link>

          {isAuthenticated && (
            <div className="flex items-center gap-1">
              {appLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={linkClass}>
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {checking ? null : isAuthenticated ? (
          <div className="flex items-center gap-3">
            {user?.firstName && (
              <div className="hidden items-center gap-2 text-sm font-medium sm:flex">
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300"
                >
                  {user.firstName.charAt(0).toUpperCase()}
                </span>
                <span className="text-gray-700 dark:text-white/80">{user.firstName}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className={`flex items-center gap-1.5 rounded-lg border border-gray-300 p-2 text-sm font-medium transition hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10 sm:px-3 sm:py-1.5 ${focusRing}`}
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-gray-100 dark:hover:bg-white/10 ${focusRing}`}
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className={`rounded-lg bg-emerald-500 px-3.5 py-1.5 text-sm font-semibold text-black transition hover:bg-emerald-400 ${focusRing}`}
            >
              Sign up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;