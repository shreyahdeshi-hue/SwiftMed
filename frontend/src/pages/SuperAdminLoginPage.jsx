import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function SuperAdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await login({
        email: email.trim(),
        password,
        expectedRole: "super_admin",
      });
      if (data?.user?.role !== "super_admin") {
        logout();
        setError("Access denied. Super Admin credentials required.");
        return;
      }
      navigate("/super-admin/dashboard", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid Super Admin credentials.");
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
            to="/login"
            className="font-label text-label-lg text-on-primary-container hover:underline"
          >
            Patient Portal Login
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-surface rounded-xl border border-outline-variant p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
              Super Admin Portal
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              System Governance
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Platform-wide oversight for hospitals, departments, admin roles,
              and audit logs.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant flex items-start gap-3">
            <span className="material-symbols-outlined text-xl text-on-primary-container shrink-0 mt-0.5">
              admin_panel_settings
            </span>
            <p className="font-body text-label-md text-on-surface-variant">
              Platform-wide administrative actions are recorded in immutable
              audit logs.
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
                Super Admin Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="super.admin@swiftmed.health"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Password
              </span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-4 pr-11 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 p-1 text-on-surface-variant hover:text-primary"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg disabled:opacity-60"
            >
              {submitting ? "Signing In..." : "Sign In to Super Admin"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
