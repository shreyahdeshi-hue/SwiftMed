import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PatientLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : "/patient/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await login({
        email: email.trim(),
        password,
        expectedRole: "patient",
      });
      if (data?.user?.role !== "patient") {
        logout();
        setError("Please use a patient account to access the Patient Portal.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || "Invalid email or password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <header className="bg-surface border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                local_hospital
              </span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">
              SwiftMed
            </span>
          </Link>
          <Link
            to="/"
            className="font-label text-label-lg text-on-primary-container hover:underline"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-surface rounded-xl border border-outline-variant p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
              Patient Portal
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Welcome Back
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Sign in with your email and password to manage appointments and
              health records.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Email Address
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Password
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
            >
              {submitting ? "Signing In..." : "Sign In to Patient Portal"}
            </button>
          </form>

          <div className="pt-4 border-t border-outline-variant text-center space-y-2">
            <p className="font-body text-body-md text-on-surface-variant">
              New to SwiftMed?{" "}
              <Link
                to="/register"
                className="font-label text-label-lg text-on-primary-container hover:underline"
              >
                Create Patient Account
              </Link>
            </p>
            <p className="font-body text-label-md text-on-surface-variant">
              Are you a doctor?{" "}
              <Link
                to="/doctor/login"
                className="font-label text-label-md text-secondary hover:underline"
              >
                Sign in to Doctor Portal
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
