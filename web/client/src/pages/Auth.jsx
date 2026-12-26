import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function Auth({ mode = "login" }) {
  const { status, isAuthenticated, login, register, googleLogin, error, setError } = useAuth();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError("");
  }, [mode, setError]);

  useEffect(() => {
    if (!googleClientId || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async ({ credential }) => {
        try {
          await googleLogin(credential);
        } catch {
          // The auth context exposes the error.
        }
      },
    });
  }, [googleLogin]);

  if (status === "initializing") {
    return <main className="grid min-h-screen place-items-center bg-[#F5F1EB] dark:bg-[#242321]">Loading...</main>;
  }
  if (isAuthenticated) return <Navigate to={location.state?.from?.pathname || "/"} replace />;

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (mode === "register") await register({ name, email, password });
      else await login({ email, password });
    } catch {
      // The auth context exposes the error.
    } finally {
      setSubmitting(false);
    }
  };

  const renderGoogle = () => {
    if (!googleClientId) {
      return <p className="text-xs text-[#958B80]">Google login is not configured.</p>;
    }
    return (
      <button
        type="button"
        onClick={() => window.google?.accounts?.id?.prompt()}
        className="w-full rounded-xl border border-[#E9E2D8] bg-white px-4 py-3 text-sm font-medium text-[#292621]"
      >
        Continue with Google
      </button>
    );
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#F5F1EB] p-6 dark:bg-[#242321]">
      <section className="w-full max-w-md rounded-2xl border border-[#E9E2D8] bg-white p-6 shadow-sm dark:border-[#48443D] dark:bg-[#302E2A]">
        <h1 className="text-2xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
          {mode === "register" ? "Create your account" : "Welcome back"}
        </h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "register" && (
            <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} placeholder="Name" className="w-full rounded-xl border border-[#E9E2D8] p-3 dark:border-[#48443D] dark:bg-[#393630]" />
          )}
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Email" className="w-full rounded-xl border border-[#E9E2D8] p-3 dark:border-[#48443D] dark:bg-[#393630]" />
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} placeholder="Password" className="w-full rounded-xl border border-[#E9E2D8] p-3 dark:border-[#48443D] dark:bg-[#393630]" />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button disabled={submitting} type="submit" className="w-full rounded-xl bg-[#A88D70] py-3 text-sm font-semibold text-white disabled:opacity-60">
            {submitting ? "Please wait..." : mode === "register" ? "Create account" : "Log in"}
          </button>
        </form>
        <div className="mt-4">{renderGoogle}</div>
        <p className="mt-5 text-center text-sm text-[#77716A]">
          {mode === "register" ? "Already have an account?" : "New to Life OS?"}{" "}
          <Link className="font-semibold text-[#8D7052]" to={mode === "register" ? "/login" : "/register"}>
            {mode === "register" ? "Log in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
