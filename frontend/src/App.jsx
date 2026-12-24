
import { useEffect } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FileText, Loader2 } from "lucide-react";
import { checkAuth } from "./features/authSlice";
import Navbar from "./Components/Navbar";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import DocChat from "./pages/DocChat";
import JobMatch from "./pages/JobMatch";
import Quiz from "./pages/Quiz";

function Splash() {
  return (
    <div
      role="status"
      className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 bg-white text-black dark:bg-black dark:text-white"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-emerald-500 text-black shadow-lg shadow-emerald-500/25">
        <FileText size={28} />
      </span>
      <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-white/70">
        <Loader2 size={16} className="animate-spin text-emerald-500" />
        Loading DocChat...
      </p>
    </div>
  );
}

function RequireAuth() {
  const { isAuthenticated, checking } = useSelector((state) => state.auth);
  if (checking) return <Splash />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function GuestOnly() {
  const { isAuthenticated, checking } = useSelector((state) => state.auth);
  if (checking) return <Splash />;
  return isAuthenticated ? <Navigate to="/chat" replace /> : <Outlet />;
}

function App() {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <>
      {/* Hide the global navbar on the landing page */}
      {location.pathname !== "/" && <Navbar />}

      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/chat" element={<DocChat />} />
          <Route path="/job-match" element={<JobMatch />} />
          <Route path="/quiz" element={<Quiz />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
