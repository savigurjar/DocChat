import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { AlertCircle, Eye, EyeOff, FileText, Loader2 } from "lucide-react";
import { loginUser, registerUser, clearError } from "../features/authSlice";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4DFE]";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-[#9F4DFE] focus:ring-4 focus:ring-[#9F4DFE]/15 aria-[invalid=true]:border-red-500 dark:border-white/20 dark:bg-black dark:placeholder:text-white/30";

/* -----------------------------
   Keyframes (injected once)
----------------------------- */

const STYLES = `
  @keyframes auth-fade-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes auth-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes auth-float {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-5px); }
  }
  @keyframes auth-gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes auth-drift {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50%      { transform: translate(20px, -10px) scale(1.05); }
  }

  .auth-fade-up { animation: auth-fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
  .auth-fade-in { animation: auth-fade-in 0.5s ease both; }
  .auth-float   { animation: auth-float 4s ease-in-out infinite; }
  .auth-drift   { animation: auth-drift 14s ease-in-out infinite; }

  .auth-gradient-text {
    background: linear-gradient(110deg, #9F4DFE, #B87BFF, #D4B0FF, #9F4DFE);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: auth-gradient-shift 6s ease infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-500 auth-fade-in">
          {error.message}
        </p>
      )}
    </div>
  );
}

function Auth({ mode }) {
  const isLogin = mode === "login";
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [mode, dispatch]);

  const onSubmit = (data) => {
    dispatch(isLogin ? loginUser(data) : registerUser(data));
  };

  const fieldProps = (name) => ({
    id: name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: inputClass,
  });

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-white bg-[radial-gradient(circle_at_50%_0%,rgba(159,77,254,0.16),transparent_60%)] px-4 py-10 text-black selection:bg-[#9F4DFE] selection:text-white dark:bg-black dark:text-white">
      <style>{STYLES}</style>

      {/* Ambient drifting glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] max-w-full -translate-x-1/2 rounded-full bg-[#9F4DFE]/10 blur-[120px] auth-drift dark:bg-[#9F4DFE]/[0.08]" />

      <div className="relative w-full max-w-sm">
        <div className="mb-6 text-center auth-fade-up">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#9F4DFE] text-white shadow-lg shadow-[#9F4DFE]/30 auth-float">
            <FileText size={24} />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            {isLogin ? (
              <>
                <span className="auth-gradient-text">Log in</span>
              </>
            ) : (
              <>
                Create your <span className="auth-gradient-text">account</span>
              </>
            )}
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-white/60">
            {isLogin
              ? "Get back to your documents."
              : "Start asking your documents questions."}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl transition-shadow duration-500 hover:shadow-2xl hover:shadow-[#9F4DFE]/10 dark:border-white/10 dark:bg-neutral-950 auth-fade-up"
          style={{ animationDelay: "0.1s" }}
        >
          {!isLogin && (
            <div className="auth-fade-up" style={{ animationDelay: "0.15s" }}>
              <Field id="firstName" label="First name" error={errors.firstName}>
                <input
                  {...register("firstName", { required: "Enter your first name." })}
                  {...fieldProps("firstName")}
                  autoComplete="given-name"
                />
              </Field>
            </div>
          )}

          <div className="auth-fade-up" style={{ animationDelay: "0.2s" }}>
            <Field id="emailId" label="Email" error={errors.emailId}>
              <input
                {...register("emailId", { required: "Enter your email." })}
                {...fieldProps("emailId")}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </Field>
          </div>

          <div className="auth-fade-up" style={{ animationDelay: "0.25s" }}>
            <Field id="password" label="Password" error={errors.password}>
              <div className="relative">
                <input
                  {...register("password", { required: "Enter your password." })}
                  {...fieldProps("password")}
                  className={`${inputClass} pr-12`}
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-500 transition-colors duration-200 hover:text-[#7C2FE0] dark:text-white/50 dark:hover:text-[#B87BFF] ${focusRing}`}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
          </div>

          {!isLogin && (
            <p
              className="text-xs text-gray-500 auth-fade-up dark:text-white/50"
              style={{ animationDelay: "0.3s" }}
            >
              Use 8+ characters with upper and lower case letters, a number and a symbol.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 auth-fade-in dark:text-red-400"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#9F4DFE] px-4 py-2.5 font-semibold text-white shadow-lg shadow-[#9F4DFE]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B87BFF] hover:shadow-xl hover:shadow-[#9F4DFE]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${focusRing} auth-fade-up`}
            style={{ animationDelay: "0.35s" }}
          >
            {/* Shimmer sweep on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            {loading && <Loader2 size={16} className="animate-spin" />}
            {isLogin ? "Log in" : "Sign up"}
          </button>
        </form>

        <p
          className="mt-5 text-center text-sm text-gray-500 auth-fade-up dark:text-white/60"
          style={{ animationDelay: "0.4s" }}
        >
          {isLogin ? "New here? " : "Already have an account? "}
          <Link
            to={isLogin ? "/signup" : "/login"}
            className="font-medium text-[#7C2FE0] transition-colors duration-200 hover:underline dark:text-[#B87BFF]"
          >
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Auth;