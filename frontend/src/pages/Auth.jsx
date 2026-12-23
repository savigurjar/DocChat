import { useEffect } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { loginUser, registerUser, clearError } from "../features/authSlice";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2 outline-none focus:border-emerald-500 dark:border-white/20";

function Auth({ mode }) {
  const isLogin = mode === "login";
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    dispatch(clearError());
  }, [mode, dispatch]);

  // After success the router sends the user to /chat (see GuestOnly in App.jsx)
  const onSubmit = (data) => {
    dispatch(isLogin ? loginUser(data) : registerUser(data));
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white px-4 text-black dark:bg-black dark:text-white">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-3 rounded-2xl border border-gray-200 p-6 dark:border-white/10"
      >
        <h1 className="text-2xl font-extrabold">{isLogin ? "Log in" : "Create your account"}</h1>

        {!isLogin && (
          <input {...register("firstName", { required: true })} placeholder="First name" className={inputClass} />
        )}
        <input
          {...register("emailId", { required: true })}
          type="email"
          placeholder="Email"
          autoComplete="email"
          className={inputClass}
        />
        <input
          {...register("password", { required: true })}
          type="password"
          placeholder="Password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          className={inputClass}
        />

        {!isLogin && (
          <p className="text-xs text-gray-500 dark:text-white/50">
            Use 8+ characters with upper and lower case letters, a number and a symbol.
          </p>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isLogin ? "Log in" : "Sign up"}
        </button>

        <p className="text-center text-sm text-gray-500 dark:text-white/60">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link to={isLogin ? "/signup" : "/login"} className="font-medium text-emerald-600 hover:underline dark:text-emerald-400">
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Auth;
