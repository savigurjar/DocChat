import { Link, NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FileText, LogOut } from "lucide-react";
import { logoutUser } from "../features/authSlice";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${
    isActive
      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
      : "text-gray-600 hover:text-black dark:text-white/70 dark:hover:text-white"
  }`;

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-white/10 dark:bg-black/90">
      <nav className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold">
            <FileText size={20} className="text-emerald-500" />
            DocChat
          </Link>

          {isAuthenticated && (
            <div className="flex items-center gap-1">
              <NavLink to="/chat" className={linkClass}>
                Chat
              </NavLink>
              <NavLink to="/job-match" className={linkClass}>
                Job match
              </NavLink>
            </div>
          )}
        </div>

        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-600 dark:text-white/70 sm:inline">{user?.firstName}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50 dark:border-white/20 dark:hover:bg-white/10"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/10">
              Log in
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-black hover:bg-emerald-400"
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
