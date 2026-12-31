


import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, getChatPathAfterAuth, saveAuthSession } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [takingLonger, setTakingLonger] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const slowLoginTimer = window.setTimeout(
      () => setTakingLonger(true),
      5000
    );

    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        auth: false,
        body: {
          email: form.email.trim(),
          password: form.password,
        },
      });
      saveAuthSession(result);
      const returnTo = location.state?.from;
      navigate(
        typeof returnTo === "string" &&
          returnTo.startsWith("/") &&
          !returnTo.startsWith("//")
          ? returnTo
          : getChatPathAfterAuth()
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      window.clearTimeout(slowLoginTimer);
      setLoading(false);
      setTakingLonger(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101c35] px-4 py-12 text-white">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-700 bg-[#172641] p-6 shadow-xl sm:p-8">
        <h1 className="mb-2 text-3xl font-bold">
          Welcome Back
        </h1>

        <p className="mb-6 text-slate-300">
          Log in to continue your ImpanoLink journey.
        </p>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-950 p-3 text-red-200"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block">
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-600 bg-[#101c35] p-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-600 bg-[#101c35] p-3 outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging In..." : "Login"}
          </button>
          {loading && takingLonger && (
            <p role="status" className="text-sm text-slate-300">
              This is taking longer than usual. Keep this page open while the
              server responds.
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-slate-300">
          Don't have an account?{" "}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-cyan-400 hover:underline"
          >
            Create Account
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-slate-400">
          Sign in to access your groups and messages across devices.
        </p>
      </div>
    </main>
  );
}
