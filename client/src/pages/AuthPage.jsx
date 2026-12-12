import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ displayName: form.displayName, email: form.email, password: form.password });
      } else {
        await login({ email: form.email, password: form.password });
      }
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" to="/">
          <span className="brand-mark">W</span>
          <span className="brand-name">WhatChanged<small>OPERATIONS</small></span>
        </Link>
        <div className="auth-heading">
          <p className="eyebrow">{isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}</p>
          <h1>{isRegister ? "Join WhatChanged" : "Sign in"}</h1>
          <p>{isRegister ? "Create an account to follow your services and incidents." : "Sign in to continue to your operations dashboard."}</p>
        </div>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <form className="stacked-form auth-form" onSubmit={submit}>
          {isRegister && (
            <label>Your name
              <input autoComplete="name" maxLength="100" name="displayName" onChange={update} required value={form.displayName} />
            </label>
          )}
          <label>Email
            <input autoComplete="email" name="email" onChange={update} required type="email" value={form.email} />
          </label>
          <label>Password
            <input autoComplete={isRegister ? "new-password" : "current-password"} minLength={isRegister ? 8 : undefined} name="password" onChange={update} required type="password" value={form.password} />
          </label>
          <button className="button button-primary" disabled={submitting} type="submit">
            {submitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to WhatChanged?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create account"}</Link>
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
