import { useEffect } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { checkAuth } from "./features/authSlice";
import Navbar from "./Components/Navbar";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import DocChat from "./pages/DocChat";
import JobMatch from "./pages/JobMatch";

function Splash() {
  return (
    <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-white text-black dark:bg-black dark:text-white">
      <Loader2 className="animate-spin" />
    </div>
  );
}

// Pages that need a logged-in user
function RequireAuth() {
  const { isAuthenticated, checking } = useSelector((state) => state.auth);
  if (checking) return <Splash />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

// Login and signup: logged-in users go straight to the chat
function GuestOnly() {
  const { isAuthenticated, checking } = useSelector((state) => state.auth);
  if (checking) return <Splash />;
  return isAuthenticated ? <Navigate to="/chat" replace /> : <Outlet />;
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/chat" element={<DocChat />} />
          <Route path="/job-match" element={<JobMatch />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
