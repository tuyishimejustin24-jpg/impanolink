
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, getChatPathAfterAuth, saveAuthSession } from "../api";
import {
  Handshake,
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Globe,
} from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "talent",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const fullName = form.full_name.trim();
    const email = form.email.trim().toLowerCase();

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest("/api/auth/register", {
        method: "POST",
        auth: false,
        body: {
          full_name: fullName,
          email,
          password: form.password,
          role: form.role,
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
      setLoading(false);
    }
  }

  return (
   <main className="min-h-screen bg-gradient-to-br from-[#071d49] via-[#075985] to-[#00a94f] px-3 py-4 sm:px-6 lg:flex lg:h-screen lg:min-h-0 lg:items-center lg:justify-center lg:overflow-hidden lg:py-3">

   <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[24px] bg-white shadow-2xl lg:h-full lg:max-h-[calc(100vh-24px)] lg:min-h-0 lg:grid-cols-2">

        {/* LEFT BRANDING PANEL */}
        <section className="relative flex min-h-[350px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#05245d] via-[#075985] to-[#00b85a] p-6 text-white sm:p-8 lg:min-h-0">

          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[35px] border-cyan-400/20" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-green-400/20 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-3 flex items-center gap-3">
              <Handshake size={48} className="text-cyan-300" />
              <h1 className="text-3xl font-extrabold sm:text-4xl">
                Impano<span className="text-green-400">Link</span>
              </h1>
            </div>

            <p className="ml-1 text-lg italic text-cyan-300">
              Skills Into Opportunities
            </p>

            <div className="mt-12">
              <h2 className="text-4xl font-extrabold leading-tight sm:text-5xl">
                Join Our
                <span className="block text-green-400">
                  Community!
                </span>
              </h2>

              <p className="mt-5 max-w-sm text-lg leading-relaxed text-blue-50">
                Create your account and unlock new opportunities in Rwanda.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8">
            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=85"
              alt="Young professional using technology"
           className="h-44 w-full rounded-2xl object-cover shadow-xl sm:h-52 lg:h-48"
            />
            <p className="mt-3 text-sm text-blue-100">
              Discover opportunities. Share your talent. Grow together.
            </p>
          </div>
        </section>

        {/* RIGHT REGISTER FORM */}
        <section className="relative flex items-center justify-center bg-white px-5 py-5 text-[#17243b] sm:px-8 lg:min-h-0 lg:overflow-hidden lg:px-9 lg:py-3">

          <div className="absolute right-6 top-6 flex items-center gap-2 rounded-full border border-blue-200 px-4 py-2 text-sm font-semibold">
            <Globe size={18} />
            EN
          </div>

       <div className="w-full max-w-sm">

            <div className="mb-7 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                <UserPlus size={42} className="text-green-600" />
              </div>

              <h2 className="text-3xl font-extrabold sm:text-4xl">
                Create Account
              </h2>

              <p className="mt-2 text-slate-500">
                Fill in the form below to get started
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">

              {/* FULL NAME */}
              <div className="flex items-center gap-3 rounded-xl border-2 border-blue-100 px-4 transition focus-within:border-blue-400">
                <UserRound className="shrink-0 text-[#17243b]" size={22} />
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Full Name"
                  className="w-full bg-transparent py-4 outline-none"
                />
              </div>

              {/* EMAIL */}
              <div className="flex items-center gap-3 rounded-xl border-2 border-blue-100 px-4 transition focus-within:border-blue-400">
                <Mail className="shrink-0 text-[#17243b]" size={22} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="Email Address"
                  className="w-full bg-transparent py-4 outline-none"
                />
              </div>

              {/* PASSWORD */}
              <div className="flex items-center gap-3 rounded-xl border-2 border-blue-100 px-4 transition focus-within:border-blue-400">
                <Lock className="shrink-0 text-[#17243b]" size={22} />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Password"
                  className="w-full bg-transparent py-4 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="text-slate-500"
                >
                  {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
                </button>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="flex items-center gap-3 rounded-xl border-2 border-blue-100 px-4 transition focus-within:border-blue-400">
                <Lock className="shrink-0 text-[#17243b]" size={22} />
                <input
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  placeholder="Confirm Password"
                  className="w-full bg-transparent py-4 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                  className="text-slate-500"
                >
                  {showConfirm ? <EyeOff size={21} /> : <Eye size={21} />}
                </button>
              </div>

              {/* ROLE */}
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full rounded-xl border-2 border-blue-100 bg-white px-4 py-4 outline-none focus:border-blue-400"
              >
                <option value="talent">Talent — Showcase My Skills</option>
                <option value="employer">Employer — Find Talented People</option>
              </select>

              {/* CREATE ACCOUNT */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-green-600 to-green-500 py-4 font-bold text-white shadow-lg transition hover:from-green-700 hover:to-green-600 disabled:opacity-60"
              >
                <UserPlus size={23} />
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-300" />
              <span className="text-slate-500">OR</span>
              <div className="h-px flex-1 bg-slate-300" />
            </div>

            {/* GOOGLE BUTTON */}
            <button
              type="button"
              onClick={() =>
                setError("Google sign-in is not connected yet.")
              }
              className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-slate-200 py-4 font-semibold shadow-sm transition hover:bg-slate-50"
            >
              <svg viewBox="0 0 48 48" className="h-6 w-6">
                <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/>
                <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/>
                <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18z"/>
                <path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"/>
              </svg>
              Continue with Google
            </button>

            {/* LOGIN LINK */}
            <p className="mt-7 text-center text-sm text-slate-600 sm:text-base">
              Already have an account?{" "}
              <Link
                to="/login"
                state={location.state}
                className="font-bold text-blue-600 hover:underline"
              >
                Login →
              </Link>
            </p>

            <p className="mt-5 text-center text-xs text-slate-400">
              Your account and chat groups are shared with other ImpanoLink users.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}
