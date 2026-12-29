import { useState } from "react";
import Button from "../components/Button.jsx";
import TextField from "../components/TextField.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

function AuthForm({ signup = false }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(
        `${API_URL}/${signup ? "signup" : "login"}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Please try again.");
      window.location.href = "/feed";
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <p className="eyebrow">{signup ? "Get started" : "Welcome back"}</p>
        <h1>{signup ? "Create your account" : "Log in to Developer Network"}</h1>
        <p className="muted">
          {signup
            ? "Make space for your next collaboration."
            : "Pick up where your network left off."}
        </p>
        <form onSubmit={submit} className="form-stack">
          {signup && (
            <>
              <TextField
                label="First name"
                autoComplete="given-name"
                value={form.firstName}
                onChange={update("firstName")}
                required
                minLength="3"
              />
              <TextField
                label="Last name"
                autoComplete="family-name"
                value={form.lastName}
                onChange={update("lastName")}
                required
                minLength="3"
              />
            </>
          )}
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            value={form.emailId}
            onChange={update("emailId")}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            value={form.password}
            onChange={update("password")}
            required
            minLength="8"
          />
          {message && <StatusMessage tone="error">{message}</StatusMessage>}
          <Button type="submit" disabled={loading}>
            {loading ? "Please wait..." : signup ? "Create account" : "Log in"}
          </Button>
        </form>
        {!signup && (
          <a className="auth-small-link" href="/forgot-password">
            Forgot your password?
          </a>
        )}
        <p className="auth-switch">
          {signup ? "Already a member?" : "New to Developer Network?"}{" "}
          <a href={signup ? "/login" : "/signup"}>
            {signup ? "Log in" : "Create an account"}
          </a>
        </p>
      </div>
    </section>
  );
}

export function LoginPage() {
  return <AuthForm />;
}
export function SignupPage() {
  return <AuthForm signup />;
}

export function ForgotPasswordPage() {
  const [emailId, setEmailId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not send the reset link.");
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <p className="eyebrow">Account help</p>
        <h1>Reset your password</h1>
        <p className="muted">
          We'll send a reset link to the email address on your account.
        </p>
        <form onSubmit={submit} className="form-stack">
          <TextField
            label="Email address"
            type="email"
            value={emailId}
            onChange={(event) => setEmailId(event.target.value)}
            required
          />
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          {message && <StatusMessage tone="success">{message}</StatusMessage>}
          <Button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
        </form>
        <p className="auth-switch">
          <a href="/login">Back to log in</a>
        </p>
      </div>
    </section>
  );
}

export function ResetPasswordPage({ token }) {
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${API_URL}/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newPassword }),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not reset password.");
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <p className="eyebrow">Account help</p>
        <h1>Choose a new password</h1>
        <form onSubmit={submit} className="form-stack">
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength="8"
          />
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          {message && (
            <StatusMessage tone="success">
              {message} <a href="/login">Log in</a>
            </StatusMessage>
          )}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save password"}
          </Button>
        </form>
      </div>
    </section>
  );
}


