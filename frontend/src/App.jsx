import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "./utils/axiosClient";
import DocChat from "./pages/DocChat";

function AuthForm({ onDone }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    setError("");
    try {
      const url = mode === "login" ? "/user/login" : "/user/register";
      const response = await axiosClient.post(url, data);
      onDone(response.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-black dark:bg-black dark:text-white">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-3 rounded-2xl border border-gray-200 dark:border-white/10 p-6"
      >
        <h1 className="text-2xl font-extrabold">{mode === "login" ? "Log in" : "Create account"}</h1>

        {mode === "register" && (
          <input
            {...register("firstName", { required: true })}
            placeholder="First name"
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2 dark:border-white/20"
          />
        )}
        <input
          {...register("emailId", { required: true })}
          type="email"
          placeholder="Email"
          className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2 dark:border-white/20"
        />
        <input
          {...register("password", { required: true })}
          type="password"
          placeholder="Password"
          className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2 dark:border-white/20"
        />

        {error && <p className="text-sm text-red-500">{error}</p>}
        {mode === "register" && (
          <p className="text-xs text-gray-500 dark:text-white/50">
            Password needs 8+ characters with upper and lower case, a number and a symbol.
          </p>
        )}

        <button className="w-full rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black hover:bg-emerald-400">
          {mode === "login" ? "Log in" : "Sign up"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="w-full text-sm text-gray-500 hover:underline dark:text-white/60"
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>
      </form>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    axiosClient
      .get("/user/check")
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) return null;
  if (!user) return <AuthForm onDone={setUser} />;
  return <DocChat />;
}

export default App;