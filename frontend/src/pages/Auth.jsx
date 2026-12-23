import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { AlertCircle, Eye, EyeOff, FileText, Loader2 } from "lucide-react";
import { loginUser, registerUser, clearError } from "../features/authSlice";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 aria-[invalid=true]:border-red-500 dark:border-white/20 dark:bg-black dark:placeholder:text-white/30";

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-500">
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

  // After success the router sends the user to /chat (see GuestOnly in App.jsx)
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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-white bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.14),transparent_60%)] px-4 py-10 text-black dark:bg-black dark:text-white">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-500 text-black shadow-lg shadow-emerald-500/25">
            <FileText size={24} />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            {isLogin ? "Log in" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-white/60">
            {isLogin ? "Get back to your documents." : "Start asking your documents questions."}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-neutral-950"
        >
          {!isLogin && (
            <Field id="firstName" label="First name" error={errors.firstName}>
              <input
                {...register("firstName", { required: "Enter your first name." })}
                {...fieldProps("firstName")}
                autoComplete="given-name"
              />
            </Field>
          )}

          <Field id="emailId" label="Email" error={errors.emailId}>
            <input
              {...register("emailId", { required: "Enter your email." })}
              {...fieldProps("emailId")}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>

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
                className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-500 hover:text-black dark:text-white/50 dark:hover:text-white ${focusRing}`}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          {!isLogin && (
            <p className="text-xs text-gray-500 dark:text-white/50">
              Use 8+ characters with upper and lower case letters, a number and a symbol.
            </p>
          )}

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60 ${focusRing}`}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {isLogin ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-500 dark:text-white/60">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link
            to={isLogin ? "/signup" : "/login"}
            className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Auth;